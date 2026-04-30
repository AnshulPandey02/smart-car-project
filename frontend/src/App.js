import { useEffect, useMemo, useRef, useState, useId } from "react";
import { CITY_STORAGE_KEY, INDIAN_CITIES, CAR_IMAGES, BODY_TYPES, BRAND_ENTRIES, FEATURED_CARS, NEW_CARS } from './data';

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";
const TOKEN_KEY = "smartcar_token";
const USER_KEY = "smartcar_user";

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function authHeaders() {
  const headers = { "Content-Type": "application/json" };
  const t = getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  return headers;
}

/** Unique Smart Car wordmark + icon (blue gradient, car silhouette + signal arcs). */
function SmartCarLogo({ size = 44 }) {
  const uid = useId().replace(/:/g, "");
  const gradId = `sc-grad-${uid}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className="shrink-0 drop-shadow-sm"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="48" y2="48">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1e40af" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="12"
        fill={`url(#${gradId})`}
      />
      <path
        fill="#ffffff"
        fillOpacity="0.95"
        d="M12 29.5h24c.8 0 1.5-.6 1.5-1.4v-.2l-1.2-3.2c-.3-.8-1-1.3-1.8-1.4l-3.4-.4-2.1-4.2c-.4-.8-1.2-1.3-2.1-1.3H17c-.9 0-1.7.5-2.1 1.3l-2.1 4.2-3.4.4c-.8.1-1.5.6-1.8 1.4l-1.2 3.2v.2c0 .8.7 1.4 1.5 1.4zm2.5-2.5c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm19 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
      />
      <path
        fill="none"
        stroke="#bfdbfe"
        strokeWidth="1.2"
        strokeLinecap="round"
        d="M32 11c2 1 3.5 3 4 5.2M28 9.5c3 1 5.5 4 6 7.5"
      />
    </svg>
  );
}

function BrandLogoMark({ name, domain, image }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-sm font-bold text-dekho shadow-inner"
        aria-hidden
      >
        {name.trim().charAt(0)}
      </span>
    );
  }
  
  const imgSrc = image || `https://logo.clearbit.com/${domain}?size=128`;

  return (
    <img
      src={imgSrc}
      alt={`${name} logo`}
      width={48}
      height={48}
      loading="lazy"
      decoding="async"
      className="h-12 w-12 shrink-0 rounded-lg bg-gray-50 object-contain p-1.5 shadow-inner transition-transform duration-300 ease-out group-hover:scale-110"
      onError={() => setFailed(true)}
    />
  );
}

function carImageFor(id) {
  const key = String(id || "0");
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash << 5) - hash + key.charCodeAt(i);
    hash |= 0;
  }
  return CAR_IMAGES[Math.abs(hash) % CAR_IMAGES.length];
}

function listingImage(car) {
  if (car?.image) return car.image;
  return carImageFor(car?._id);
}

function formatPriceDisplay(price) {
  if (price === undefined || price === null || price === "") return "—";
  const n = Number(String(price).replace(/[^0-9.]/g, ""));
  if (Number.isFinite(n) && n >= 10000000) {
    return `₹${(n / 10000000).toFixed(2)} Cr`;
  }
  if (Number.isFinite(n) && n >= 100000) {
    return `₹${(n / 100000).toFixed(2)} Lakh`;
  }
  return `₹${price}`;
}

function CarDetailsPage({ car, listingTab, onBack }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans motion-reduce:transform-none animate-fade-in flex flex-col">
      <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white shadow-header flex-none">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <button 
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 text-dekho font-semibold hover:text-dekho-dark hover:-translate-x-1 transition-transform"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Back to Listings
          </button>
          <a href="/" className="flex shrink-0 items-center gap-2 transition-opacity hover:opacity-90">
             <span className="text-xl font-bold tracking-tight">
               <span className="text-dekho">Smart</span>
               <span className="text-dekho-dark">Car</span>
             </span>
          </a>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 md:py-12 flex flex-col lg:flex-row gap-10">
        <div className="w-full lg:w-3/5">
          <div className="relative aspect-[16/10] sm:aspect-video w-full overflow-hidden rounded-2xl bg-gray-100 shadow-xl group">
             <img src={listingImage(car)} alt={car.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
             <div className="absolute top-4 left-4">
                <span className="bg-white/95 backdrop-blur-sm text-dekho text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-md shadow-sm">
                   {listingTab === "used" ? "Quality Used" : "Brand New"}
                </span>
             </div>
          </div>
          
          <div className="mt-10 bg-white rounded-2xl p-6 md:p-8 shadow-card border border-gray-100">
             <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <svg className="w-6 h-6 text-dekho" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                Seller Remarks
             </h3>
             <p className="text-gray-600 text-base leading-relaxed p-5 bg-slate-50 rounded-xl border border-slate-100 italic">
                "{car.description || 'No additional remarks from the seller. The car is in good running condition.'}"
             </p>
          </div>
        </div>

        <div className="w-full lg:w-2/5 flex flex-col gap-6">
          <div className="bg-white rounded-2xl p-6 md:p-8 shadow-card border border-gray-100">
             <div className="mb-2">
                <span className="inline-block px-3 py-1 bg-dekho/10 text-dekho text-xs font-bold rounded-full uppercase tracking-wider">{car.brand}</span>
             </div>
             <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2 leading-tight">{car.title}</h1>
             <p className="text-gray-500 mb-6 text-lg">{car.bodyType || 'Unknown Body Type'} {car.year ? `• Model ${car.year}` : ''}</p>
             
             <div className="border-t border-b border-gray-100 py-6 mb-8 flex items-end justify-between">
                <div>
                   <p className="text-xs text-gray-400 font-semibold uppercase tracking-widest mb-1">Selling Price</p>
                   <p className="text-4xl md:text-5xl font-black text-dekho tracking-tight">{formatPriceDisplay(car.price)}</p>
                </div>
                {listingTab === "used" && car.year && (
                   <div className="text-right">
                      <p className="text-xl font-bold text-gray-800">{new Date().getFullYear() - car.year} Yrs</p>
                      <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Old</p>
                   </div>
                )}
             </div>

             <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 hover:border-dekho/30 transition-colors">
                   <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Fuel Type</p>
                   <p className="font-semibold text-gray-900 text-lg">{car.fuelType || 'N/A'}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 hover:border-dekho/30 transition-colors">
                   <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Driven</p>
                   <p className="font-semibold text-gray-900 text-lg">{car.kmDriven ? Number(car.kmDriven).toLocaleString('en-IN') + ' km' : '0 km'}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 hover:border-dekho/30 transition-colors">
                   <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Mileage</p>
                   <p className="font-semibold text-gray-900 text-lg">{car.mileage ? car.mileage + (car.fuelType==='Electric'?'':' kml') : 'N/A'}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 hover:border-dekho/30 transition-colors">
                   <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Transmission</p>
                   <p className="font-semibold text-gray-900 text-lg">{car.description?.toLowerCase().includes('at') || car.description?.toLowerCase().includes('amt') || car.title?.toLowerCase().includes('amt') || car.title?.toLowerCase().includes('at') ? 'Automatic' : 'Manual'}</p>
                </div>
             </div>

             {car.features && car.features.length > 0 && (
                <div className="mb-8">
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Key Features</h4>
                  <div className="flex flex-wrap gap-2">
                    {car.features.map(f => (
                      <span key={f} className="bg-white border border-gray-200 text-gray-700 text-sm px-3 py-1.5 rounded-full font-medium shadow-sm hover:border-dekho hover:text-dekho transition-colors cursor-default">{f}</span>
                    ))}
                  </div>
                </div>
             )}

             <button className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold tracking-wide py-4 px-6 rounded-xl shadow-[0_4px_20px_rgba(34,211,238,0.4)] hover:shadow-[0_6px_25px_rgba(34,211,238,0.6)] hover:-translate-y-0.5 transition-all text-lg flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                Contact Seller
             </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function App() {
  const [cars, setCars] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    brand: "",
    price: "",
    year: "",
    fuelType: "",
    kmDriven: "",
    description: "",
  });
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [listingTab, setListingTab] = useState("used");
  const [activeBodyType, setActiveBodyType] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [selectedCar, setSelectedCar] = useState(null);
  const [selectedCity, setSelectedCity] = useState(() => {
    try {
      return localStorage.getItem(CITY_STORAGE_KEY) || "New Delhi";
    } catch {
      return "New Delhi";
    }
  });
  const [cityOpen, setCityOpen] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const cityWrapRef = useRef(null);
  const [sellOpen, setSellOpen] = useState(false);
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const fetchCars = () => {
    fetch(`${API_BASE}/api/cars`)
      .then((res) => res.json())
      .then((data) => setCars(Array.isArray(data) ? data : []))
      .catch(() => setCars([]));
  };

  useEffect(() => {
    fetchCars();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CITY_STORAGE_KEY, selectedCity);
    } catch {
      /* ignore */
    }
  }, [selectedCity]);

  useEffect(() => {
    if (!cityOpen) return;
    const handle = (e) => {
      if (cityWrapRef.current && !cityWrapRef.current.contains(e.target)) {
        setCityOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [cityOpen]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!getToken()) {
      setAuthError("Log in to post or edit a listing.");
      setAuthTab("login");
      setAuthOpen(true);
      return;
    }

    const url = editId
      ? `${API_BASE}/api/cars/${editId}`
      : `${API_BASE}/api/cars/add`;
    const method = editId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(formData),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          data.message ||
          (Array.isArray(data.errors) ? data.errors.join(" ") : null) ||
          "Could not save listing";
        window.alert(msg);
        return;
      }

      fetchCars();
      setEditId(null);
      setFormData({
        title: "",
        brand: "",
        price: "",
        year: "",
        fuelType: "",
        kmDriven: "",
        description: "",
      });
      setSellOpen(false);
    } catch (err) {
      console.log(err);
      window.alert("Network error — is the backend running?");
    }
  };

  const handleDelete = async (id) => {
    if (!getToken()) {
      setAuthError("Log in to delete listings.");
      setAuthTab("login");
      setAuthOpen(true);
      return;
    }
    if (!window.confirm("Delete this listing?")) return;

    try {
      const res = await fetch(`${API_BASE}/api/cars/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        window.alert(data.message || "Delete failed");
        return;
      }
      fetchCars();
    } catch (err) {
      console.log(err);
    }
  };

  const submitAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const path =
        authTab === "login" ? "/api/auth/login" : "/api/auth/register";
      const body =
        authTab === "login"
          ? { email: authForm.email, password: authForm.password }
          : {
              name: authForm.name,
              email: authForm.email,
              password: authForm.password,
            };
      const res = await fetch(`${API_BASE}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.message || "Something went wrong");
        setAuthLoading(false);
        return;
      }
      if (data.token) {
        localStorage.setItem(TOKEN_KEY, data.token);
        const u = data.user || {
          name: authForm.name || "User",
          email: authForm.email,
        };
        localStorage.setItem(USER_KEY, JSON.stringify(u));
        setUser(u);
      }
      setAuthOpen(false);
      setAuthForm({ name: "", email: "", password: "" });
    } catch {
      setAuthError("Network error — is the backend running?");
    }
    setAuthLoading(false);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  const openSellFlow = () => {
    if (!getToken()) {
      setAuthError("Log in to list your car.");
      setAuthTab("login");
      setAuthOpen(true);
      return;
    }
    setEditId(null);
    setFormData({
      title: "",
      brand: "",
      price: "",
      year: "",
      fuelType: "",
      kmDriven: "",
      description: "",
    });
    setSellOpen(true);
  };

  const handleEdit = (car) => {
    if (!getToken()) {
      setAuthError("Log in to edit your listing.");
      setAuthTab("login");
      setAuthOpen(true);
      return;
    }
    setFormData({
      title: car.title,
      brand: car.brand,
      price: car.price,
      year: car.year,
      fuelType: car.fuelType,
      kmDriven: car.kmDriven,
      description: car.description,
    });
    setEditId(car._id);
    setSellOpen(true);
  };

  const runHeroSearch = (e) => {
    e.preventDefault();
    setSearch((s) => s.trim());
    const listingsSection = document.getElementById("listings");
    if (listingsSection) {
      listingsSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const filteredCityList = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return INDIAN_CITIES;
    return INDIAN_CITIES.filter((c) => c.toLowerCase().includes(q));
  }, [cityQuery]);

  const allListings = useMemo(() => {
    return listingTab === "new" ? NEW_CARS : [...FEATURED_CARS, ...cars];
  }, [cars, listingTab]);

  const filteredCars = useMemo(() => {
    let result = allListings;
    
    if (activeBodyType) {
      result = result.filter(c => c.bodyType === activeBodyType);
    }
    
    if (activeFilter === "By Budget") {
      result = [...result].sort((a,b) => a.price - b.price);
    } else if (activeFilter === "By Brand") {
      result = [...result].sort((a,b) => (a.brand || "").localeCompare(b.brand || ""));
    }

    const q = search.trim().toLowerCase();
    if (!q) return result;
    return result.filter((car) => {
      const blob = [
        car.title,
        car.brand,
        car.description,
        car.year,
        car.fuelType,
        car.kmDriven,
        car.bodyType
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return blob.includes(q);
    });
  }, [allListings, search, activeBodyType, activeFilter]);
  
  const closeModal = () => setSelectedCar(null);

  if (selectedCar) {
    return <CarDetailsPage car={selectedCar} listingTab={listingTab} onBack={closeModal} />;
  }

  return (
    <div className="min-h-screen bg-slate-50  font-sans motion-reduce:transform-none">
      {/* Top strip */}
      <div className="bg-slate-900 text-white/90 text-xs sm:text-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-end gap-4 px-4 py-2">
          <div ref={cityWrapRef} className="relative">
            <button
              type="button"
              aria-expanded={cityOpen}
              aria-haspopup="listbox"
              onClick={() => {
                setCityOpen((o) => !o);
                if (!cityOpen) setCityQuery("");
              }}
              className="flex items-center gap-1.5 rounded px-1 py-0.5 transition-colors duration-200 hover:bg-white/10 hover:text-white"
            >
              <svg
                className="h-3.5 w-3.5 shrink-0 opacity-80"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <path d="M12 21s7-4.5 7-11a7 7 0 10-14 0c0 6.5 7 11 7 11z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span className="opacity-70">City</span>
              <span className="max-w-[120px] truncate font-medium text-white">
                {selectedCity}
              </span>
              <span aria-hidden>▾</span>
            </button>
            {cityOpen && (
              <div
                className="absolute right-0 z-[100] mt-2 w-[min(100vw-2rem,18rem)] rounded-xl border border-white/10 bg-[#3d4754] py-2 shadow-2xl ring-1 ring-black/20 animate-modal-content"
                role="listbox"
              >
                <div className="border-b border-white/10 px-2 pb-2">
                  <input
                    type="search"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    placeholder="Search city…"
                    className="w-full rounded-lg border border-white/20 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:border-dekho focus:ring-1 focus:ring-dekho"
                    autoFocus
                  />
                </div>
                <ul className="max-h-52 overflow-y-auto py-1">
                  {filteredCityList.length === 0 ? (
                    <li className="px-3 py-2 text-sm text-white/60">No match</li>
                  ) : (
                    filteredCityList.map((c) => (
                      <li key={c}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={c === selectedCity}
                          onClick={() => {
                            setSelectedCity(c);
                            setCityOpen(false);
                            setCityQuery("");
                          }}
                          className={`flex w-full px-3 py-2 text-left text-sm transition-colors duration-150 hover:bg-white/10 ${
                            c === selectedCity ? "font-semibold text-dekho" : "text-white/90"
                          }`}
                        >
                          {c}
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}
          </div>
          {user ? (
            <>
              <span className="opacity-90">
                Hi, <span className="font-medium text-white">{user.name}</span>
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded border border-white/30 px-3 py-0.5 text-xs font-medium transition-colors duration-200 hover:bg-white/10"
                >
                  Log out
                </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAuthError("");
                setAuthTab("login");
                setAuthOpen(true);
              }}
                className="rounded border border-white/30 px-3 py-0.5 text-xs font-medium transition-colors duration-200 hover:bg-white/10"
              >
                Login / Register
              </button>
          )}
        </div>
      </div>

      {/* Main header */}
      <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white shadow-header transition-shadow duration-300">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <a
            href="/"
            className="flex shrink-0 items-center gap-2.5 transition-opacity duration-200 hover:opacity-90"
          >
            <SmartCarLogo size={44} />
            <span className="text-xl font-bold tracking-tight">
              <span className="text-dekho">Smart</span>
              <span className="text-dekho-dark">Car</span>
            </span>
          </a>
          <button
            type="button"
            onClick={openSellFlow}
            className="whitespace-nowrap rounded-md border-2 border-dekho bg-white px-4 py-2 text-sm font-semibold text-dekho transition-all duration-200 hover:bg-dekho-muted hover:shadow-md active:scale-[0.98]"
          >
            Sell Car
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-900 pb-16 pt-24 sm:pb-24 sm:pt-32 lg:pb-32 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1920')] bg-cover bg-center bg-fixed opacity-40 mix-blend-color-dodge hover:scale-105 transition-transform duration-[20s]"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/90 via-slate-900/60 to-slate-900/90"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 z-10 animate-fade-in">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-block py-1 px-3 rounded-full bg-blue-500/10 text-blue-300 font-semibold text-xs tracking-widest border border-blue-500/20 mb-5 shadow-sm">REIMAGINED DISCOVERY</span>
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-7xl drop-shadow-2xl">
              Find your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Dream</span> Car
            </h1>
            <p className="mt-5 text-lg text-slate-300 font-light leading-relaxed">
              Experience the future of automotive retail. Browse certified new and used cars with genuine pricing algorithms and ultra-modern transparency.
            </p>
          </div>
          
          <div className="mt-12 max-w-3xl mx-auto">
            <div className="flex justify-center mb-6">
              <div className="inline-flex rounded-full bg-white/5 p-1.5 backdrop-blur-md border border-white/10 shadow-2xl">
                <button
                  type="button"
                  onClick={() => setListingTab("new")}
                  className={`rounded-full px-8 py-2.5 text-sm font-bold tracking-wide transition-all duration-300 ease-out ${
                    listingTab === "new"
                      ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg scale-[1.02]"
                      : "text-slate-300 hover:text-white hover:bg-white/10"
                  }`}
                >
                  New Cars
                </button>
                <button
                  type="button"
                  onClick={() => setListingTab("used")}
                  className={`rounded-full px-8 py-2.5 text-sm font-bold tracking-wide transition-all duration-300 ease-out ${
                    listingTab === "used"
                      ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg scale-[1.02]"
                      : "text-slate-300 hover:text-white hover:bg-white/10"
                  }`}
                >
                  Used Cars
                </button>
              </div>
            </div>

            <form
              onSubmit={runHeroSearch}
              className="relative flex items-center justify-between rounded-full bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl p-2 transition-all duration-300 focus-within:bg-white/15 focus-within:border-cyan-400/50 hover:bg-white/15 hover:border-white/30 group"
            >
              <div className="pl-5">
                <svg className="w-5 h-5 text-cyan-300 group-focus-within:text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              </div>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  listingTab === "used"
                    ? "Search model, brand, fuel, or year..."
                    : "Search new cars..."
                }
                className="w-full bg-transparent border-none px-4 py-3 text-white placeholder-slate-400/80 outline-none placeholder:font-light tracking-wide text-lg"
              />
              <button
                type="submit"
                className="rounded-full bg-white text-slate-900 px-8 py-3 text-sm font-bold transition-all duration-300 hover:bg-cyan-50 hover:shadow-[0_0_20px_rgba(34,211,238,0.5)] active:scale-95 hover:text-blue-600"
              >
                Search
              </button>
            </form>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {[
                "By Budget",
                "By Brand",
                "By Body Type",
                "Advanced search",
              ].map((label) => (
                <button
                  key={label}
                  onClick={() => setActiveFilter(activeFilter === label ? "" : label)}
                  type="button"
                  className={`rounded-full border px-5 py-2 text-xs font-semibold tracking-wider uppercase transition-all duration-300 hover:-translate-y-1 ${
                    activeFilter === label 
                      ? 'bg-cyan-400 text-slate-900 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.6)] scale-105' 
                      : 'bg-white/5 border-white/20 text-slate-300 hover:bg-white/10 hover:border-white/40 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Body type strip */}
      <section className="border-b border-gray-200 bg-white py-5">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-lg font-bold text-dekho-dark">
            Shop by body type
          </h2>
          <div className="mt-4 flex gap-3 overflow-x-auto pb-2 scrollbar-thin sm:grid sm:grid-cols-3 sm:overflow-visible">
            {BODY_TYPES.map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => setActiveBodyType(activeBodyType === b.label ? "" : b.label)}
                className={`min-w-[130px] flex-shrink-0 rounded-xl border border-gray-100 bg-gradient-to-b from-gray-50 to-white p-4 text-left shadow-card transition-all duration-300 ease-out hover:-translate-y-1 hover:border-dekho/40 hover:shadow-lg active:scale-[0.98] ${activeBodyType === b.label ? 'ring-2 ring-dekho shadow-xl bg-blue-50' : ''}`}
              >
                <p className="font-bold text-dekho-dark">{b.label}</p>
                <p className="text-xs text-gray-500">{b.sub}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Listings */}
      <section id="listings" className="mx-auto max-w-6xl px-4 py-10 transition-opacity duration-300">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-dekho-dark">
              {listingTab === "used"
                ? "Used cars for sale"
                : "New cars — trending"}
            </h2>
            <p className="text-sm text-gray-600">
              {listingTab === "used"
                ? `Showing cars for ${selectedCity}. Spotlight picks plus your listings when the backend is running.`
                : "Browse popular segments; switch to Used Car for your live inventory."}
            </p>
          </div>
          <p className="text-sm text-gray-500">
            {listingTab === "used"
              ? `${filteredCars.length} car${filteredCars.length !== 1 ? "s" : ""} found`
              : "Explore categories below"}
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCars.map((car) => (
              <article
                key={car._id}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-card transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                  <img
                    src={listingImage(car)}
                    alt={car.title || "Car"}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span className="absolute left-2 top-2 rounded bg-white/95 px-2 py-0.5 text-xs font-semibold text-dekho shadow-sm">
                    {car.featured ? "Used" : "Certified"}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="line-clamp-2 text-base font-bold text-dekho-dark">
                    {car.title}
                  </h3>
                  <p className="text-sm text-gray-500">{car.brand}</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-600">
                    {car.year && (
                      <span className="rounded bg-gray-100 px-2 py-0.5">{car.year}</span>
                    )}
                    {car.kmDriven != null && car.kmDriven !== "" && (
                      <span className="rounded bg-gray-100 px-2 py-0.5">
                        {Number(car.kmDriven).toLocaleString("en-IN")} km
                      </span>
                    )}
                    {car.fuelType && (
                      <span className="rounded bg-gray-100 px-2 py-0.5">
                        {car.fuelType}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-xl font-bold text-dekho">
                    {formatPriceDisplay(car.price)}
                  </p>
                  {car.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                      {car.description}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCar(car)}
                      className="flex-1 rounded-md border-2 border-dekho py-2 text-center text-sm font-semibold text-dekho transition-colors duration-200 hover:bg-dekho-muted active:scale-[0.98]"
                    >
                      View details
                    </button>
                    {!car.featured && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleEdit(car)}
                          className="rounded-md border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50 active:scale-[0.98]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(car._id)}
                          className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition-colors duration-200 hover:bg-red-50 active:scale-[0.98]"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

        {listingTab === "used" && filteredCars.length === 0 && (
          <div className="mt-10 rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center text-gray-600">
            <p className="font-semibold text-dekho-dark">No listings match your search</p>
            <p className="mt-2 text-sm">
              Clear the search box or run the backend and add cars via{" "}
              <span className="font-medium text-dekho">Sell Car</span>.
            </p>
          </div>
        )}
      </section>

      {/* Brands */}
      <section className="border-t border-gray-200 bg-white py-10">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-lg font-bold text-dekho-dark">Popular brands</h2>
          <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
            {BRAND_ENTRIES.map(({ name, domain, image }) => (
              <button
                key={name}
                type="button"
                className="group flex min-w-[104px] flex-col items-center gap-2 rounded-xl border border-gray-100 bg-white px-4 py-4 text-center text-sm font-medium text-gray-800 shadow-card transition-all duration-300 ease-out hover:-translate-y-1 hover:border-dekho hover:shadow-lg hover:text-dekho active:scale-[0.98]"
              >
                <BrandLogoMark name={name} domain={domain} image={image} />
                <span className="leading-tight">{name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 py-10 text-gray-300 transition-colors duration-300">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-lg font-bold text-white">
              <span className="text-dekho">Smart</span>Car
            </p>
            <p className="mt-3 text-sm leading-relaxed opacity-90">
              New & used cars, prices, and trusted listings — inspired by your favourite
              auto marketplace experience.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white">Buy</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><a href="#used" className="transition-colors duration-200 hover:text-white">Used cars</a></li>
              <li><a href="#new" className="transition-colors duration-200 hover:text-white">New cars</a></li>
              <li><a href="#compare" className="transition-colors duration-200 hover:text-white">Compare</a></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-white">Sell</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><button type="button" onClick={openSellFlow} className="text-left transition-colors duration-200 hover:text-white">Sell my car</button></li>
              <li><a href="#dealer" className="transition-colors duration-200 hover:text-white">Dealer solutions</a></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-white">Connect</p>
            <ul className="mt-3 space-y-3 text-sm">
              <li className="font-medium text-white">Anshul Pandey</li>
              <li>
                <a
                  href="mailto:anshulpandey0209@gmail.com"
                  className="text-dekho transition-colors duration-200 hover:text-white hover:underline"
                >
                  anshulpandey0209@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="mx-auto mt-10 max-w-6xl border-t border-white/10 px-4 pt-6 text-center text-xs opacity-70">
          © {new Date().getFullYear()} Smart Car Marketplace. UI inspired by India&apos;s auto discovery sites.
        </p>
      </footer>

      {/* Login / Register */}
      {authOpen && (
        <div
          className="fixed inset-0 z-[60] flex animate-fade-in items-end justify-center bg-black/45 p-4 backdrop-blur-[2px] sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-title"
        >
          <div className="w-full max-w-md animate-modal-content rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
            <div className="border-b border-gray-100 px-5 py-4">
              <div className="flex items-center justify-between">
                <h2 id="auth-title" className="text-lg font-bold text-dekho-dark">
                  {authTab === "login" ? "Welcome back" : "Create account"}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setAuthOpen(false);
                    setAuthError("");
                  }}
                  className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>
              <div className="mt-3 flex rounded-lg bg-gray-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("login");
                    setAuthError("");
                  }}
                  className={`flex-1 rounded-md py-2 text-sm font-semibold ${
                    authTab === "login"
                      ? "bg-white text-dekho shadow-sm"
                      : "text-gray-600"
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("register");
                    setAuthError("");
                  }}
                  className={`flex-1 rounded-md py-2 text-sm font-semibold ${
                    authTab === "register"
                      ? "bg-white text-dekho shadow-sm"
                      : "text-gray-600"
                  }`}
                >
                  Register
                </button>
              </div>
            </div>
            <form onSubmit={submitAuth} className="space-y-3 p-5">
              {authTab === "register" && (
                <input
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-dekho focus:ring-1 focus:ring-dekho"
                  placeholder="Full name"
                  value={authForm.name}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, name: e.target.value })
                  }
                  required={authTab === "register"}
                />
              )}
              <input
                type="email"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-dekho focus:ring-1 focus:ring-dekho"
                placeholder="Email"
                autoComplete="email"
                value={authForm.email}
                onChange={(e) =>
                  setAuthForm({ ...authForm, email: e.target.value })
                }
                required
              />
              <input
                type="password"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-dekho focus:ring-1 focus:ring-dekho"
                placeholder="Password (min 6 characters)"
                autoComplete={
                  authTab === "login" ? "current-password" : "new-password"
                }
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({ ...authForm, password: e.target.value })
                }
                required
                minLength={6}
              />
              {authError && (
                <p className="text-sm text-red-600">{authError}</p>
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-lg bg-dekho py-3 text-sm font-bold text-white hover:bg-dekho-hover disabled:opacity-60"
              >
                {authLoading
                  ? "Please wait…"
                  : authTab === "login"
                    ? "Login"
                    : "Register"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Sell / Add modal */}
      {sellOpen && (
        <div
          className="fixed inset-0 z-50 flex animate-fade-in items-end justify-center bg-black/45 p-4 backdrop-blur-[2px] sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sell-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg animate-modal-content overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-dekho-muted px-5 py-4">
              <h2 id="sell-title" className="text-lg font-bold text-dekho-dark">
                {editId ? "Edit listing" : "Sell your car"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSellOpen(false);
                  setEditId(null);
                  setFormData({
                    title: "",
                    brand: "",
                    price: "",
                    year: "",
                    fuelType: "",
                    kmDriven: "",
                    description: "",
                  });
                }}
                className="rounded-full p-2 text-gray-500 hover:bg-white hover:text-dekho-dark"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3 p-5">
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-dekho focus:ring-1 focus:ring-dekho"
                name="title"
                placeholder="Title (e.g. Hyundai Creta SX)"
                value={formData.title}
                onChange={handleChange}
                required
              />
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-dekho focus:ring-1 focus:ring-dekho"
                name="brand"
                placeholder="Brand"
                value={formData.brand}
                onChange={handleChange}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-dekho focus:ring-1 focus:ring-dekho"
                  name="price"
                  placeholder="Price (₹)"
                  value={formData.price}
                  onChange={handleChange}
                />
                <input
                  className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-dekho focus:ring-1 focus:ring-dekho"
                  name="year"
                  placeholder="Year"
                  value={formData.year}
                  onChange={handleChange}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-dekho focus:ring-1 focus:ring-dekho"
                  name="fuelType"
                  placeholder="Fuel type"
                  value={formData.fuelType}
                  onChange={handleChange}
                />
                <input
                  className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-dekho focus:ring-1 focus:ring-dekho"
                  name="kmDriven"
                  placeholder="KM driven"
                  value={formData.kmDriven}
                  onChange={handleChange}
                />
              </div>
              <textarea
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-dekho focus:ring-1 focus:ring-dekho"
                name="description"
                placeholder="Description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-dekho py-3 text-sm font-bold text-white hover:bg-dekho-hover"
              >
                {editId ? "Update listing" : "Post listing"}
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Detail Modal removed, now acts as a separate page */}
    </div>
  );
}

export default App;
