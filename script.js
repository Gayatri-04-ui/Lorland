/* ============ MOCK DATA ============ */
const PROPERTIES = [
  { id:1, title:"Green View Plot", state:"Odisha", district:"Khordha", city:"Bhubaneswar", pin:"751001", length:60, width:40, price:4500000, img:"https://picsum.photos/seed/lorland1/400/300", ownerName:"Ramesh Nair", ownerEmail:"ramesh.n@mail.com", ownerPhone:"9090909090" },
  { id:2, title:"Riverside Residential Land", state:"Odisha", district:"Cuttack", city:"Cuttack", pin:"753001", length:35, width:30, price:2100000, img:"https://picsum.photos/seed/lorland2/400/300", ownerName:"Sunita Das", ownerEmail:"sunita.d@mail.com", ownerPhone:"9123456780" },
  { id:3, title:"Hilltop Farmhouse Plot", state:"Karnataka", district:"Bengaluru Urban", city:"Bengaluru", pin:"560001", length:80, width:60, price:12500000, img:"https://picsum.photos/seed/lorland3/400/300", ownerName:"Arjun Rao", ownerEmail:"arjun.rao@mail.com", ownerPhone:"9845012345" },
  { id:4, title:"City Center Commercial Land", state:"Karnataka", district:"Mysuru", city:"Mysuru", pin:"570001", length:50, width:45, price:8900000, img:"https://picsum.photos/seed/lorland4/400/300", ownerName:"Deepa Iyer", ownerEmail:"deepa.i@mail.com", ownerPhone:"9900011122" },
  { id:5, title:"Quiet Suburb Plot", state:"Maharashtra", district:"Pune", city:"Pune", pin:"411001", length:40, width:30, price:3600000, img:"https://picsum.photos/seed/lorland5/400/300", ownerName:"Vikram Joshi", ownerEmail:"vikram.j@mail.com", ownerPhone:"9822033445" },
  { id:6, title:"Coastal Facing Land", state:"Maharashtra", district:"Raigad", city:"Alibaug", pin:"402201", length:70, width:50, price:9800000, img:"https://picsum.photos/seed/lorland6/400/300", ownerName:"Meera Kulkarni", ownerEmail:"meera.k@mail.com", ownerPhone:"9765544332" },
  { id:7, title:"Compact Plot Near Metro", state:"Telangana", district:"Hyderabad", city:"Hyderabad", pin:"500001", length:30, width:25, price:2750000, img:"https://picsum.photos/seed/lorland7/400/300", ownerName:"Kiran Reddy", ownerEmail:"kiran.r@mail.com", ownerPhone:"9666677788" },
  { id:8, title:"Open Farmland", state:"Telangana", district:"Warangal", city:"Warangal", pin:"506002", length:120, width:90, price:6500000, img:"https://picsum.photos/seed/lorland8/400/300", ownerName:"Lakshmi Prasad", ownerEmail:"lakshmi.p@mail.com", ownerPhone:"9444455566" }
];

const PENDING_OWNERS = [
  { id:1, name:"Anita Sharma", contact:"9812345670", property:"Lakeview Plot, Odisha", cert:"certificate_anita.pdf", status:"pending" },
  { id:2, name:"Rohit Verma", contact:"9823456781", property:"Green Acres, Maharashtra", cert:"certificate_rohit.pdf", status:"pending" },
  { id:3, name:"Farah Khan", contact:"9834567892", property:"Sunrise Plot, Karnataka", cert:"certificate_farah.pdf", status:"approved" }
];

let favourites = [];
let currentRole = "guest";

/* ============ INIT ============ */
document.addEventListener("DOMContentLoaded", () => {
  populateLocationFilters();
  renderPropertyGrid("featuredGrid", PROPERTIES.slice(0, 4));
  renderPropertyGrid("propertyGrid", PROPERTIES);
  document.getElementById("resultsCount").textContent = `${PROPERTIES.length} properties found`;
  renderPendingTable();
  setupNav();
  setupAuthModal();
  setupDetailModal();
  setupFilters();
  setupAdminTabs();
  setupRoleToggle();
  setupCounterAnimation();
  setupMiscButtons();
});

/* ============ NAVIGATION ============ */
function setupNav(){
  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const target = link.dataset.page;
      goToPage(target);
    });
  });

  document.getElementById("hamburgerBtn").addEventListener("click", () => {
    document.querySelector(".nav-links").classList.toggle("open");
  });

  document.getElementById("browseBtn").addEventListener("click", () => goToPage("properties"));
  document.getElementById("listBtn").addEventListener("click", () => goToPage("admin"));
}

function goToPage(pageName){
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(`page-${pageName}`).classList.add("active");
  document.querySelectorAll(".nav-link").forEach(l => l.classList.toggle("active", l.dataset.page === pageName));
  document.querySelector(".nav-links").classList.remove("open");
  if(pageName === "favourites") renderFavouritesPage();
  window.scrollTo({top:0, behavior:"smooth"});
}

/* ============ ROLE TOGGLE (GUEST/ADMIN) ============ */
function setupRoleToggle(){
  document.getElementById("guestBtn").addEventListener("click", () => setRole("guest"));
  document.getElementById("adminRoleBtn").addEventListener("click", () => setRole("admin"));
}
function setRole(role){
  currentRole = role;
  document.querySelectorAll(".role-btn").forEach(b => b.classList.toggle("active", b.dataset.role === role));
  document.querySelectorAll(".admin-only").forEach(el => el.classList.toggle("hidden", role !== "admin"));
  showToast(role === "admin" ? "Switched to admin view" : "Switched to guest view");
}

/* ============ LOCATION FILTERS ============ */
function populateLocationFilters(){
  const states = [...new Set(PROPERTIES.map(p => p.state))];
  const stateSel = document.getElementById("filterState");
  states.forEach(s => stateSel.appendChild(new Option(s, s)));

  stateSel.addEventListener("change", () => {
    const districtSel = document.getElementById("filterDistrict");
    districtSel.innerHTML = '<option value="">District</option>';
    const districts = [...new Set(PROPERTIES.filter(p => !stateSel.value || p.state === stateSel.value).map(p => p.district))];
    districts.forEach(d => districtSel.appendChild(new Option(d, d)));
  });

  document.getElementById("filterDistrict").addEventListener("change", () => {
    const state = document.getElementById("filterState").value;
    const district = document.getElementById("filterDistrict").value;
    const citySel = document.getElementById("filterCity");
    citySel.innerHTML = '<option value="">City</option>';
    const cities = [...new Set(PROPERTIES.filter(p => (!state || p.state===state) && (!district || p.district===district)).map(p => p.city))];
    cities.forEach(c => citySel.appendChild(new Option(c, c)));
  });
}

/* ============ FILTERS ============ */
function setupFilters(){
  document.getElementById("applyFilters").addEventListener("click", applyFilters);
  document.getElementById("clearFilters").addEventListener("click", () => {
    ["filterState","filterDistrict","filterCity","filterAreaSize"].forEach(id => document.getElementById(id).value = "");
    document.getElementById("filterPin").value = "";
    renderPropertyGrid("propertyGrid", PROPERTIES);
    document.getElementById("resultsCount").textContent = `${PROPERTIES.length} properties found`;
  });
  document.getElementById("globalSearchBtn").addEventListener("click", () => {
    const term = document.getElementById("globalSearch").value.trim().toLowerCase();
    goToPage("properties");
    const filtered = PROPERTIES.filter(p =>
      p.city.toLowerCase().includes(term) || p.state.toLowerCase().includes(term) ||
      p.district.toLowerCase().includes(term) || p.pin.includes(term) || term === ""
    );
    renderPropertyGrid("propertyGrid", filtered);
    document.getElementById("resultsCount").textContent = `${filtered.length} properties found`;
  });
}

function applyFilters(){
  const state = document.getElementById("filterState").value;
  const district = document.getElementById("filterDistrict").value;
  const city = document.getElementById("filterCity").value;
  const areaSize = document.getElementById("filterAreaSize").value;
  const pin = document.getElementById("filterPin").value.trim();

  const filtered = PROPERTIES.filter(p => {
    const sqft = p.length * p.width;
    const areaMatch = !areaSize ||
      (areaSize === "small" && sqft < 1000) ||
      (areaSize === "medium" && sqft >= 1000 && sqft <= 3000) ||
      (areaSize === "large" && sqft > 3000);
    return (!state || p.state === state) &&
           (!district || p.district === district) &&
           (!city || p.city === city) &&
           (!pin || p.pin.includes(pin)) &&
           areaMatch;
  });
  renderPropertyGrid("propertyGrid", filtered);
  document.getElementById("resultsCount").textContent = `${filtered.length} properties found`;
}

/* ============ PROPERTY GRID RENDER ============ */
function renderPropertyGrid(containerId, list){
  const container = document.getElementById(containerId);
  container.innerHTML = "";
  if(list.length === 0){
    container.innerHTML = `<p class="empty-msg">No properties match those filters. Try widening your search.</p>`;
    return;
  }
  list.forEach(p => {
    const isFav = favourites.includes(p.id);
    const card = document.createElement("div");
    card.className = "property-card";
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}">
      <div class="property-card-body">
        <div class="property-card-top">
          <div>
            <div class="property-title">${p.title}</div>
            <div class="property-loc">${p.city}, ${p.district}, ${p.state} - ${p.pin}</div>
          </div>
          <button class="fav-heart ${isFav ? 'active' : ''}" data-id="${p.id}" aria-label="Save to favourites">&#9825;</button>
        </div>
        <div class="property-price">&#8377;${p.price.toLocaleString('en-IN')}</div>
        <div class="property-meta"><span>${p.length} ft &times; ${p.width} ft</span><span>${p.length*p.width} sqft</span></div>
        <div class="property-card-actions">
          <button class="btn btn-primary view-detail-btn" data-id="${p.id}">View details</button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll(".fav-heart").forEach(btn => {
    btn.addEventListener("click", () => toggleFavourite(parseInt(btn.dataset.id)));
  });
  container.querySelectorAll(".view-detail-btn").forEach(btn => {
    btn.addEventListener("click", () => openDetailModal(parseInt(btn.dataset.id)));
  });
}

/* ============ FAVOURITES ============ */
function toggleFavourite(id){
  if(favourites.includes(id)){
    favourites = favourites.filter(f => f !== id);
    showToast("Removed from favourites");
  } else {
    favourites.push(id);
    showToast("Added to favourites");
  }
  document.getElementById("favCount").textContent = favourites.length;
  renderPropertyGrid("propertyGrid", PROPERTIES);
  renderPropertyGrid("featuredGrid", PROPERTIES.slice(0,4));
  if(document.getElementById("page-favourites").classList.contains("active")) renderFavouritesPage();
}

function renderFavouritesPage(){
  const favProperties = PROPERTIES.filter(p => favourites.includes(p.id));
  renderPropertyGrid("favouriteGrid", favProperties.length ? favProperties : []);
  document.getElementById("favEmptyMsg").classList.toggle("hidden", favProperties.length > 0);
}

/* ============ DETAIL MODAL WITH PLOT DIAGRAM ============ */
function setupDetailModal(){
  document.getElementById("closeDetailBtn").addEventListener("click", () => {
    document.getElementById("detailModal").classList.add("hidden");
  });
}

function openDetailModal(id){
  const p = PROPERTIES.find(pr => pr.id === id);
  if(!p) return;
  const scale = 3;
  const w = Math.min(p.width * scale, 260);
  const h = Math.min(p.length * scale, 220);

  document.getElementById("detailContent").innerHTML = `
    <h3>${p.title}</h3>
    <p style="color:var(--text-muted); margin-top:-.4rem;">${p.city}, ${p.district}, ${p.state} - ${p.pin}</p>
    <img src="${p.img}" alt="${p.title}" style="width:100%; border-radius:10px; margin-top:.6rem;">
    <div class="plot-diagram">
      <svg width="${w+40}" height="${h+40}" viewBox="0 0 ${w+40} ${h+40}">
        <rect x="20" y="20" width="${w}" height="${h}" fill="#E7EDD9" stroke="#6E7F3D" stroke-width="2"></rect>
        <text x="${(w+40)/2}" y="16" text-anchor="middle" font-size="11" fill="#5B6B7A">${p.width} ft</text>
        <text x="14" y="${(h+40)/2}" text-anchor="middle" font-size="11" fill="#5B6B7A" transform="rotate(-90 14 ${(h+40)/2})">${p.length} ft</text>
      </svg>
      <p style="font-size:.85rem; color:var(--text-muted); margin-top:.4rem;">Plot size: ${p.length} ft &times; ${p.width} ft (${p.length*p.width} sqft)</p>
    </div>
    <div class="owner-contact">
      <strong>${p.ownerName}</strong><br>
      Email: ${p.ownerEmail}<br>
      Phone: ${p.ownerPhone}
    </div>
    <button class="btn btn-primary full" style="margin-top:1rem;" onclick="window.location.href='mailto:${p.ownerEmail}'">Contact owner</button>
  `;
  document.getElementById("detailModal").classList.remove("hidden");
}

/* ============ AUTH MODAL ============ */
function setupAuthModal(){
  const modal = document.getElementById("authModal");
  document.getElementById("openAuthBtn").addEventListener("click", () => modal.classList.remove("hidden"));
  document.getElementById("closeAuthBtn").addEventListener("click", () => modal.classList.add("hidden"));
  document.getElementById("continueGuestBtn").addEventListener("click", () => {
    modal.classList.add("hidden");
    setRole("guest");
    showToast("Continuing as guest");
  });

  document.querySelectorAll(".auth-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".auth-tab").forEach(t => t.classList.remove("active"));
      document.querySelectorAll(".auth-form").forEach(f => f.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.authtab === "login" ? "loginForm" : "signupForm").classList.add("active");
    });
  });

  setupOtpButton("sendOtpLoginBtn");
  setupOtpButton("sendOtpSignupBtn");

  document.getElementById("loginForm").addEventListener("submit", e => {
    e.preventDefault();
    modal.classList.add("hidden");
    showToast("Logged in successfully");
  });
  document.getElementById("signupForm").addEventListener("submit", e => {
    e.preventDefault();
    modal.classList.add("hidden");
    showToast("Account created");
  });
}

function setupOtpButton(btnId){
  const btn = document.getElementById(btnId);
  btn.addEventListener("click", () => {
    let seconds = 30;
    btn.disabled = true;
    btn.textContent = `Resend in ${seconds}s`;
    showToast("OTP sent (demo mode - use 123456)");
    const timer = setInterval(() => {
      seconds--;
      btn.textContent = `Resend in ${seconds}s`;
      if(seconds <= 0){
        clearInterval(timer);
        btn.disabled = false;
        btn.textContent = "Send OTP";
      }
    }, 1000);
  });
}

/* ============ ADMIN TABS ============ */
function setupAdminTabs(){
  document.querySelectorAll(".admin-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab").forEach(t => t.classList.remove("active"));
      document.querySelectorAll(".admin-tab-panel").forEach(p => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.tab === "pending" ? "adminTabPending" : "adminTabAddProperty").classList.add("active");
    });
  });

  document.getElementById("addPropertyForm").addEventListener("submit", e => {
    e.preventDefault();
    showToast("Listing submitted for verification");
    e.target.reset();
  });
}

function renderPendingTable(){
  const body = document.getElementById("pendingTableBody");
  body.innerHTML = "";
  PENDING_OWNERS.forEach(o => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${o.name}</td>
      <td>${o.contact}</td>
      <td>${o.property}</td>
      <td>${o.cert}</td>
      <td><span class="status-pill status-${o.status}">${o.status}</span></td>
      <td class="action-btns">
        <button class="approve-btn" data-id="${o.id}" data-action="approved">Approve</button>
        <button class="reject-btn" data-id="${o.id}" data-action="rejected">Reject</button>
      </td>
    `;
    body.appendChild(row);
  });

  body.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      const owner = PENDING_OWNERS.find(o => o.id === parseInt(btn.dataset.id));
      owner.status = btn.dataset.action;
      renderPendingTable();
      showToast(`${owner.name} marked as ${owner.status}`);
    });
  });
}

/* ============ TRUST COUNTER ANIMATION ============ */
function setupCounterAnimation(){
  const counters = document.querySelectorAll(".trust-number");
  const stateBadge = document.getElementById("statesCovered");
  let animated = false;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(entry.isIntersecting && !animated){
        animated = true;
        counters.forEach(counter => {
          const target = parseInt(counter.dataset.target);
          animateCount(counter, target);
        });
        animateCount(stateBadge, 21);
      }
    });
  }, { threshold: 0.3 });

  if(counters.length) observer.observe(counters[0].closest(".trust"));
}

function animateCount(el, target){
  let current = 0;
  const step = Math.ceil(target / 60);
  const interval = setInterval(() => {
    current += step;
    if(current >= target){
      current = target;
      clearInterval(interval);
    }
    el.textContent = current.toLocaleString('en-IN');
  }, 25);
}

/* ============ TOAST ============ */
function showToast(msg){
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.add("hidden"), 2500);
}

/* ============ MISC ============ */
function setupMiscButtons(){}