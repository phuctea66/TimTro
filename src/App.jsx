import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  CreditCard,
  EyeOff,
  Heart,
  Home as HomeIcon,
  KeyRound,
  Lock,
  MapPin,
  Menu,
  MessageCircle,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  UsersRound,
  Wallet,
  Wifi,
  X,
} from "lucide-react";
import { initialRooms } from "./data/mockRooms.js";
import { initialListingPayments } from "./data/mockListingPayments.js";
import { initialProfiles } from "./data/mockProfiles.js";
import { initialConnections, initialMessages } from "./data/mockConnections.js";
import { calculateCompatibility } from "./utils/compatibility.js";

const DataContext = createContext(null);
const useData = () => useContext(DataContext);
const read = (key, fallback) => {
  try {
    const item = localStorage.getItem(`timtro:${key}`);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
};
const money = (n) =>
  `${(Number(n || 0) / 1_000_000).toLocaleString("en-US", { maximumFractionDigits: 1 })}M VND`;
const areaList = [
  "Cau Giay",
  "Thanh Xuan",
  "Dong Da",
  "Ha Dong",
  "Nam Tu Liem",
  "Ba Dinh",
];
const habitNames = {
  sleep: "Sleep schedule",
  smoking: "Smoking",
  pets: "Pets",
  cooking: "Cooking",
  cleanliness: "Cleanliness",
  guests: "Guests",
};
const areaImages = [
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1493809842364-78817add4b3?auto=format&fit=crop&w=1200&q=85",
];

const LISTING_FEE = 50000;
const LISTING_DURATION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const moneyExact = (n) => `${Number(n || 0).toLocaleString("en-US")} VND`;
const formatDate = (val) => {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};
const formatDateTime = (val) => {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};
const isRoomExpired = (room) =>
  Boolean(room?.expiresAt && new Date(room.expiresAt).getTime() <= Date.now());
const isRoomPublic = (room) =>
  room?.status === "published" && !room?.hidden && !isRoomExpired(room);
const daysRemaining = (expiresAt) => {
  if (!expiresAt) return null;
  const diff = new Date(expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / DAY_MS));
};
const computeRenewedExpiry = (room) => {
  const base =
    room?.expiresAt && new Date(room.expiresAt).getTime() > Date.now()
      ? new Date(room.expiresAt).getTime()
      : Date.now();
  return new Date(base + LISTING_DURATION_DAYS * DAY_MS).toISOString();
};
const makeCode = (prefix) => {
  const stamp = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${stamp}-${rand}`;
};
const PAYMENT_METHODS = [
  {
    id: "vietqr",
    label: "VietQR (Demo)",
    desc: "Simulated instant QR bank transfer",
    icon: QrCode,
  },
  {
    id: "momo",
    label: "MoMo Wallet (Demo)",
    desc: "Simulated e-wallet confirmation",
    icon: Wallet,
  },
  {
    id: "bank-transfer",
    label: "Bank Transfer (Demo)",
    desc: "Simulated domestic bank transfer",
    icon: Building2,
  },
];
const methodLabel = (id) =>
  PAYMENT_METHODS.find((m) => m.id === id)?.label || id || "Demo";
const listingStatusBadge = (room) => {
  if (room?.status === "pending") return { key: "pending", label: "Pending" };
  if (room?.status === "rejected")
    return { key: "rejected", label: "Rejected" };
  if (room?.hidden) return { key: "hidden", label: "Hidden" };
  if (isRoomExpired(room)) return { key: "expired", label: "Expired" };
  return { key: "published", label: "Approved" };
};
const REJECT_REASONS = [
  "Incomplete address or contact info",
  "Unclear or missing room photos",
  "Duplicate listing",
  "Violates community guidelines",
];

function DataProvider({ children }) {
  const [rooms, setRooms] = useState(() => read("rooms", initialRooms));
  const [listingPayments, setListingPayments] = useState(() =>
    read("listingPayments", initialListingPayments),
  );
  const [profiles, setProfiles] = useState(() =>
    read("profiles", initialProfiles),
  );
  const [connections, setConnections] = useState(() =>
    read("connections", initialConnections),
  );
  const [messages, setMessages] = useState(() =>
    read("messages", initialMessages),
  );
  const [user, setUser] = useState(() => read("user", null));
  useEffect(
    () => localStorage.setItem("timtro:rooms", JSON.stringify(rooms)),
    [rooms],
  );
  useEffect(
    () =>
      localStorage.setItem(
        "timtro:listingPayments",
        JSON.stringify(listingPayments),
      ),
    [listingPayments],
  );
  useEffect(
    () => localStorage.setItem("timtro:profiles", JSON.stringify(profiles)),
    [profiles],
  );
  useEffect(
    () =>
      localStorage.setItem("timtro:connections", JSON.stringify(connections)),
    [connections],
  );
  useEffect(
    () => localStorage.setItem("timtro:messages", JSON.stringify(messages)),
    [messages],
  );
  useEffect(
    () => localStorage.setItem("timtro:user", JSON.stringify(user)),
    [user],
  );
  const value = {
    rooms,
    setRooms,
    listingPayments,
    setListingPayments,
    profiles,
    setProfiles,
    connections,
    setConnections,
    messages,
    setMessages,
    user,
    setUser,
  };
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

function Logo({ light = false }) {
  return (
    <Link
      to="/"
      className={`logo ${light ? "logo-light" : ""}`}
      aria-label="TimTro home"
    >
      <span className="logo-mark">
        <HomeIcon size={19} strokeWidth={2.5} />
        <i />
      </span>
      <span>
        Tim<span>Tro</span>
      </span>
    </Link>
  );
}
function Header() {
  const { user, setUser } = useData();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);
  return (
    <header className="header">
      <div className="header-inner">
        <Logo />
        <button
          className="mobile-toggle icon-button"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav className={`nav ${open ? "nav-open" : ""}`}>
          <NavLink to="/rooms">Find a room</NavLink>
          <NavLink to="/roommates">Find a roommate</NavLink>
          {user?.role === "user" && (
            <NavLink to="/connections" className="nav-connection">
              Connections
            </NavLink>
          )}
          {user?.role === "landlord" && (
            <NavLink to="/landlord">My Listings</NavLink>
          )}
          {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
          {user ? (
            <div className="user-nav">
              <img
                className="avatar avatar-small"
                src={
                  user.avatar ||
                  (user.role === "admin"
                    ? "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"
                    : user.role === "landlord"
                      ? "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"
                      : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80")
                }
                alt={user.name}
              />
              <div className="user-nav-details">
                <span className="user-nav-name">{user.name}</span>
                <span className={`role-pill role-pill-${user.role || "user"}`}>
                  {user.role === "admin"
                    ? "Admin"
                    : user.role === "landlord"
                      ? "Landlord"
                      : "User"}
                </span>
              </div>
              <button
                className="text-button"
                onClick={() => {
                  setUser(null);
                }}
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link to="/login" className="button button-primary button-small">
              Sign in <ArrowRight size={15} />
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
function Footer() {
  const {
    setRooms,
    setListingPayments,
    setProfiles,
    setConnections,
    setMessages,
    setUser,
  } = useData();
  return (
    <footer className="footer">
      <div className="container footer-top">
        <div>
          <Logo />
          <p>A better place to land — and someone to share it with.</p>
        </div>
        <div className="footer-links">
          <Link to="/rooms">Find a room</Link>
          <Link to="/roommates">Find a roommate</Link>
          <Link to="/privacy">Data privacy</Link>
          <Link to="/login">Demo login</Link>
        </div>
        <div className="footer-note">
          Made for your next chapter <Sparkles size={14} className="inline text-brand-gold" aria-hidden="true" />
        </div>
      </div>
      <div className="container footer-pledge">
        <span className="footer-pledge-text">
          <ShieldCheck size={16} aria-hidden="true" />
          <span>
            <strong>No-Data-Selling Pledge:</strong> TimTro never sells, rents,
            or trades your personal data to third parties.
          </span>
        </span>
        <Link to="/privacy" className="inline-link">
          Read policy <ArrowRight size={14} />
        </Link>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 TimTro. A home for new beginnings.</span>
        <button
          className="text-button"
          onClick={() => {
            if (confirm("Reset all demo data on this device?")) {
              [
                "rooms",
                "listingPayments",
                "profiles",
                "connections",
                "messages",
                "user",
              ].forEach((k) => localStorage.removeItem(`timtro:${k}`));
              setRooms(initialRooms);
              setListingPayments(initialListingPayments);
              setProfiles(initialProfiles);
              setConnections(initialConnections);
              setMessages(initialMessages);
              setUser(null);
            }
          }}
        >
          Reset demo data
        </button>
      </div>
    </footer>
  );
}
function Shell({ children }) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Header />
      <main id="main-content">{children}</main>
      <Footer />
    </>
  );
}
function RoomCard({ room, compact = false }) {
  return (
    <Link
      to={`/rooms/${room.id}`}
      className={`room-card ${compact ? "room-card-compact" : ""}`}
    >
      <div className="room-image-wrap">
        <img
          src={room.images?.[0] || areaImages[0]}
          alt={room.title}
          loading="lazy"
        />
        <span className="image-tag">{room.area}</span>
        <button
          className="heart-button"
          onClick={(e) => {
            e.preventDefault();
            e.currentTarget.classList.toggle("liked");
          }}
          aria-label={`Save ${room.title} to favorites`}
        >
          <Heart size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="room-card-content">
        <div className="room-card-title">
          <h3>{room.title}</h3>
          <span className="price">
            {money(room.price)}
            <small>/mo</small>
          </span>
        </div>
        <p className="muted location">
          <MapPin size={15} aria-hidden="true" />
          {room.address}
        </p>
        <div className="room-meta">
          <span>
            <BedDouble size={15} aria-hidden="true" />
            {room.size} m²
          </span>
          <span>
            <Bath size={15} aria-hidden="true" />
            Private bath
          </span>
          <span>
            <Wifi size={15} aria-hidden="true" />
            Wi-Fi
          </span>
        </div>
      </div>
    </Link>
  );
}
function ProfileCard({ profile, matched = false }) {
  const type = profile.type === "has-room";
  return (
    <Link to={`/roommates/${profile.id}`} className="profile-card">
      <div className="profile-card-head">
        <img
          className="avatar avatar-large"
          src={profile.avatar || `https://i.pravatar.cc/180?u=${profile.id}`}
          alt={profile.displayName}
          loading="lazy"
        />
        <div className="profile-title">
          <div className="profile-name-row">
            <h3>{profile.displayName}</h3>
            {matched && (
              <span className="match-pill">
                <Check size={12} aria-hidden="true" />
                Connected
              </span>
            )}
          </div>
          <p>
            <MapPin size={14} aria-hidden="true" />
            {profile.area}
          </p>
        </div>
        <span className="profile-arrow">
          <ArrowRight size={17} aria-hidden="true" />
        </span>
      </div>
      <div className="profile-type">
        {type ? "Has a room" : "Looking for a room"} <span>·</span> Move-in{" "}
        {new Date(profile.moveInDate).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })}
      </div>
      <p className="profile-intro">{profile.intro}</p>
      <div className="profile-card-foot">
        <strong>
          Up to {money(profile.budget)}
          <small> / person</small>
        </strong>
        <div className="tag-list">
          {Object.entries(profile.habits || {})
            .slice(0, 2)
            .map(([k, v]) => (
              <span className="tag" key={k}>
                {String(v).replaceAll("-", " ")}
              </span>
            ))}
        </div>
      </div>
    </Link>
  );
}
function SectionHeading({ kicker, title, action, to }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{kicker}</span>
        <h2>{title}</h2>
      </div>
      {action && (
        <Link className="inline-link" to={to}>
          {action}
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
function Home() {
  const { rooms, profiles } = useData();
  const roomResults = rooms.filter((r) => isRoomPublic(r)).slice(0, 3);
  const people = profiles.filter((p) => p.id !== "profile-me").slice(0, 3);
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow hero-eyebrow">
              <Sparkles size={14} /> FIND YOUR PLACE, FIND YOUR PEOPLE
            </span>
            <h1>
              A home feels better
              <br />
              when it <em>feels like you.</em>
            </h1>
            <p>
              Find a room that fits your life — and a roommate who might just
              become your favorite part of it.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/rooms">
                Explore rooms <ArrowRight size={17} />
              </Link>
              <Link className="button button-outline" to="/roommates">
                <UsersRound size={17} /> Meet roommates
              </Link>
            </div>
            <div className="hero-trust">
              <div className="avatar-stack">
                <img src="https://i.pravatar.cc/80?img=47" />
                <img src="https://i.pravatar.cc/80?img=12" />
                <img src="https://i.pravatar.cc/80?img=32" />
              </div>
              <span>
                <strong>1,200+</strong> people found their next home
              </span>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-image-main">
              <img
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85"
                alt="Warm, sunlit living room"
              />
            </div>
            <div className="floating-note note-match">
              <span className="note-icon">
                <Heart size={17} fill="currentColor" />
              </span>
              <span>
                <strong>92% match</strong>
                <small>Good things start here</small>
              </span>
            </div>
            <div className="floating-note note-home">
              <span className="note-icon note-yellow">
                <KeyRound size={17} />
              </span>
              <span>
                <strong>Room for you</strong>
                <small>Cau Giay · Hanoi</small>
              </span>
            </div>
            <div className="hero-sticker">
              Your next
              <br />
              <strong>chapter ↗</strong>
            </div>
          </div>
        </div>
        <div className="hero-bottom container">
          <span>THOUGHTFULLY MATCHED</span>
          <span>ROOMS WITH CHARACTER</span>
          <span>ZERO DATA SELLING</span>
          <span>REAL PEOPLE, REAL CONNECTIONS</span>
        </div>
      </section>
      <section className="container explore-section">
        <SectionHeading
          kicker="A PLACE TO BEGIN"
          title="What are you looking for?"
        />
        <div className="explore-grid">
          <Link to="/rooms" className="explore-card explore-rooms">
            <div className="explore-card-content">
              <span className="eyebrow">THE RIGHT SPACE</span>
              <h3>
                Find a room
                <br />
                that feels like home.
              </h3>
              <span className="circle-arrow">
                <ArrowRight size={19} />
              </span>
            </div>
            <img
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85"
              alt="Thoughtful apartment interior"
            />
          </Link>
          <Link to="/roommates" className="explore-card explore-people">
            <div className="explore-card-content">
              <span className="eyebrow">THE RIGHT PEOPLE</span>
              <h3>
                Find your kind
                <br />
                of roommate.
              </h3>
              <span className="circle-arrow">
                <ArrowRight size={19} />
              </span>
            </div>
            <div className="people-visual">
              <img src="https://i.pravatar.cc/160?img=47" alt="" />
              <img src="https://i.pravatar.cc/160?img=12" alt="" />
              <div className="people-bubble">
                <UsersRound size={22} />
              </div>
            </div>
            <span className="floating-caption">
              Good chemistry
              <br />
              makes a home <Sparkles size={13} className="inline text-brand-gold" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>
      <section className="soft-section">
        <div className="container">
          <SectionHeading
            kicker="ROOMS WITH A LITTLE MORE SOUL"
            title="Your next place is out there."
            action="See all rooms"
            to="/rooms"
          />
          <div className="card-grid">
            {roomResults.map((r) => (
              <RoomCard room={r} key={r.id} />
            ))}
          </div>
        </div>
      </section>
      <section className="container people-section">
        <SectionHeading
          kicker="GOOD PEOPLE, GOOD ENERGY"
          title="Meet your next favorite person."
          action="Find your match"
          to="/roommates"
        />
        <div className="card-grid">
          {people.map((p) => (
            <ProfileCard profile={p} key={p.id} />
          ))}
        </div>
      </section>
      <section className="container privacy-strip" aria-labelledby="privacy-strip-title">
        <div className="privacy-strip-icon">
          <ShieldCheck size={24} aria-hidden="true" />
        </div>
        <div className="privacy-strip-copy">
          <span className="eyebrow">PRIVACY FIRST</span>
          <h2 id="privacy-strip-title">Your personal data is never for sale.</h2>
          <p>
            TimTro is funded by transparent landlord listing fees (50,000 VND /
            30 days) — never by selling, renting, or trading user profiles,
            phone numbers, or messages.
          </p>
        </div>
        <Link to="/privacy" className="button button-outline">
          Read privacy policy <ArrowRight size={16} />
        </Link>
      </section>
      <section className="container closing-cta">
        <div>
          <span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
          <h2>
            Finding home should
            <br />
            feel a little more human.
          </h2>
          <p>Start with a room. Stay for the people.</p>
          <Link className="button button-light" to="/roommates">
            Find your people <ArrowRight size={17} />
          </Link>
        </div>
        <div className="cta-orbit">
          <div className="orbit-ring" />
          <span className="orbit-icon">
            <HomeIcon size={42} />
          </span>
          <span className="orbit-star">
            <Sparkles size={32} aria-hidden="true" />
          </span>
          <span className="orbit-dot" />
        </div>
      </section>
    </>
  );
}

function RoomsPage() {
  const { rooms, user } = useData();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("All areas");
  const [price, setPrice] = useState("Any budget");
  const [sort, setSort] = useState("Recommended");
  const [showFilters, setShowFilters] = useState(false);
  const items = useMemo(
    () =>
      rooms
        .filter((r) => isRoomPublic(r))
        .filter((r) =>
          `${r.title} ${r.area} ${r.address} ${r.description}`
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .filter((r) => area === "All areas" || r.area === area)
        .filter(
          (r) =>
            price === "Any budget" ||
            (price === "Under 2M"
              ? r.price < 2e6
              : price === "2–3M"
                ? r.price >= 2e6 && r.price < 3e6
                : price === "3–5M"
                  ? r.price >= 3e6 && r.price <= 5e6
                  : r.price > 5e6),
        )
        .sort((a, b) =>
          sort === "Price: low to high"
            ? a.price - b.price
            : sort === "Price: high to low"
              ? b.price - a.price
              : 0,
        ),
    [rooms, query, area, price, sort],
  );
  return (
    <div className="page container">
      <div className="page-intro">
        <div>
          <span className="eyebrow">ROOMS THAT FEEL LIKE HOME</span>
          <h1>
            Find your <em>place.</em>
          </h1>
          <p>Thoughtful spaces for wherever life takes you next.</p>
        </div>
        <button
          className="button button-primary"
          onClick={() =>
            user?.role === "landlord"
              ? navigate("/rooms/new")
              : navigate("/login?next=/rooms/new")
          }
        >
          <Plus size={17} /> List a room
        </button>
      </div>
      <div className="search-panel">
        <label className="search-input">
          <Search size={19} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by neighborhood, address, or keyword"
          />
        </label>
        <div
          className={`filter-controls ${showFilters ? "filters-visible" : ""}`}
        >
          <label>
            <span>Neighborhood</span>
            <select value={area} onChange={(e) => setArea(e.target.value)}>
              <option>All areas</option>
              {areaList.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Monthly budget</span>
            <select value={price} onChange={(e) => setPrice(e.target.value)}>
              {["Any budget", "Under 2M", "2–3M", "3–5M", "Over 5M"].map(
                (x) => (
                  <option key={x}>{x}</option>
                ),
              )}
            </select>
          </label>
          <button
            className="button button-filter"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>
      </div>
      <div className="results-top">
        <span>
          <strong>{items.length}</strong> thoughtfully picked spaces
        </span>
        <label>
          Sort by{" "}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option>Recommended</option>
            <option>Price: low to high</option>
            <option>Price: high to low</option>
          </select>
        </label>
      </div>
      {items.length ? (
        <div className="card-grid room-results">
          {items.map((room) => (
            <RoomCard room={room} key={room.id} />
          ))}
        </div>
      ) : (
        <Empty
          title="No rooms found just yet"
          body="Try a different neighborhood or clear your filters."
          action={() => {
            setQuery("");
            setArea("All areas");
            setPrice("Any budget");
          }}
        />
      )}
    </div>
  );
}
function Empty({ title, body, action, button = "Clear filters" }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Search size={23} />
      </span>
      <h3>{title}</h3>
      <p>{body}</p>
      {action && (
        <button className="button button-outline" onClick={action}>
          {button}
        </button>
      )}
    </div>
  );
}

function RoomDetail() {
  const { id } = useParams();
  const { rooms, user } = useData();
  const navigate = useNavigate();
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const room = rooms.find((r) => r.id === id);
  if (!room) return <NotFound />;
  const canPreview =
    user?.role === "admin" ||
    (user?.role === "landlord" && room.ownerId === user.id);
  const isPublic = isRoomPublic(room);
  if (!isPublic && !canPreview) {
    return (
      <div className="container page">
        <Empty
          title="This listing is currently unavailable"
          body="This room may be pending review, expired, or removed by the host."
          action={() => navigate("/rooms")}
          button="Browse available rooms"
        />
      </div>
    );
  }
  const badge = listingStatusBadge(room);
  return (
    <div className="container page detail-page">
      <button className="back-link" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} /> Back to rooms
      </button>
      {!isPublic && (
        <div className="preview-status-banner" role="note">
          <AlertCircle size={17} aria-hidden="true" />
          <span>
            <strong>Preview mode:</strong> This listing is currently{" "}
            <span className={`status-pill status-${badge.key}`}>
              {badge.label}
            </span>{" "}
            and hidden from public search.
          </span>
        </div>
      )}
      <div className="detail-heading">
        <div>
          <span className="eyebrow">A PLACE TO MAKE YOUR OWN</span>
          <h1>{room.title}</h1>
          <p>
            <MapPin size={16} />
            {room.address}
          </p>
        </div>
        <strong className="detail-price">
          {money(room.price)}
          <small> / month</small>
        </strong>
      </div>
      <div className="gallery">
        <img
          className="gallery-main"
          src={room.images?.[0] || areaImages[0]}
          alt={room.title}
        />
        <div>
          {(room.images?.slice(1, 3) || areaImages.slice(1)).map((im, i) => (
            <img key={i} src={im} alt={`${room.title} view ${i + 2}`} loading="lazy" />
          ))}
        </div>
      </div>
      <div className="detail-columns">
        <article className="detail-main">
          <section>
            <h2>About this space</h2>
            <p>{room.description}</p>
          </section>
          <section>
            <h2>The details</h2>
            <div className="detail-facts">
              <span>
                <BedDouble />
                {room.size} m²
              </span>
              <span>
                <MapPin />
                {room.area}, Hanoi
              </span>
              <span>
                <ShieldCheck />
                Secure building
              </span>
            </div>
          </section>
          <section>
            <h2>What you'll love</h2>
            <div className="amenity-list">
              {room.amenities?.map((a) => (
                <span key={a}>
                  <Check size={15} />
                  {a}
                </span>
              ))}
            </div>
          </section>
        </article>
        <aside className="booking-card">
          <span className="eyebrow">MAKE IT YOURS</span>
          <h3>
            Come see it
            <br />
            for yourself.
          </h3>
          <p>
            Send a visit request and the host will get back to you to confirm a
            time.
          </p>
          <button
            className="button button-primary button-full"
            onClick={() => setModal(true)}
          >
            Request a viewing <ArrowRight size={16} />
          </button>
          <small>
            <ShieldCheck size={14} />
            No commitment — just a first look
          </small>
        </aside>
      </div>
      {modal && (
        <ViewingModal
          room={room}
          close={() => setModal(false)}
          sent={() => {
            setModal(false);
            setToast(true);
            setTimeout(() => setToast(false), 3500);
          }}
        />
      )}
      {toast && (
        <Toast message="Viewing request received. The host will contact you to confirm." />
      )}
    </div>
  );
}
function Modal({ title, children, close, wide = false }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        className={`modal ${wide ? "modal-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-head">
          <div>
            <span className="eyebrow">TIMTRO</span>
            <h2>{title}</h2>
          </div>
          <button className="icon-button" onClick={close} aria-label="Close">
            <X />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
function Field({ label, children, error, required, id }) {
  const errorId = id && error ? `${id}-error` : undefined;
  return (
    <div className="field">
      {label && (
        <label htmlFor={id}>
          {label}
          {required && <i aria-hidden="true"> *</i>}
        </label>
      )}
      {React.isValidElement(children) && id
        ? React.cloneElement(children, {
            id,
            "aria-invalid": !!error,
            "aria-describedby": errorId,
          })
        : children}
      {error && (
        <small id={errorId} className="field-error" role="alert">
          {error}
        </small>
      )}
    </div>
  );
}
function ViewingModal({ room, close, sent }) {
  const [form, setForm] = useState({
    name: "",
    contact: "",
    date: "",
    note: "",
  });
  const [err, setErr] = useState({});
  function submit(e) {
    e.preventDefault();
    const x = {};
    if (!form.name.trim()) x.name = "Please enter your name.";
    if (!form.contact.trim()) x.contact = "Add a phone number or email.";
    if (!form.date || new Date(form.date) < new Date())
      x.date = "Choose a future date and time.";
    setErr(x);
    if (!Object.keys(x).length) sent();
  }
  return (
    <Modal title="Request a viewing" close={close}>
      <p className="modal-copy">
        See if <strong>{room.title}</strong> feels like your next place. The
        host will contact you to confirm.
      </p>
      <form onSubmit={submit} className="form-stack">
        <Field label="Your name" required error={err.name} id="viewing-name">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Alex Nguyen"
            autoComplete="name"
          />
        </Field>
        <Field label="Phone or email" required error={err.contact} id="viewing-contact">
          <input
            value={form.contact}
            onChange={(e) => setForm({ ...form, contact: e.target.value })}
            placeholder="How can the host reach you?"
            autoComplete="tel email"
          />
        </Field>
        <Field label="Preferred date & time" required error={err.date} id="viewing-date">
          <input
            type="datetime-local"
            min={new Date(Date.now() + 3600000).toISOString().slice(0, 16)}
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
        </Field>
        <Field label="A note for the host" id="viewing-note">
          <textarea
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder="Anything you'd like them to know?"
            rows="3"
          />
        </Field>
        <p className="privacy-micro-note">
          <ShieldCheck size={14} aria-hidden="true" />
          <span>
            Used only to coordinate this viewing — we never sell your data.{" "}
            <Link to="/privacy" onClick={close} className="inline-policy-link">
              Policy
            </Link>
          </span>
        </p>
        <button className="button button-primary button-full">
          Send viewing request <ArrowRight size={16} aria-hidden="true" />
        </button>
      </form>
    </Modal>
  );
}
function Toast({ message }) {
  return (
    <div className="toast" role="status" aria-live="polite">
      <span>
        <Check size={17} aria-hidden="true" />
      </span>
      {message}
    </div>
  );
}

function RoommatesPage() {
  const { profiles, connections, user } = useData();
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("All areas");
  const [type, setType] = useState("Any situation");
  const [budget, setBudget] = useState("Any budget");
  const [habit, setHabit] = useState("Any lifestyle");
  const [toast, setToast] = useState(false);
  const nav = useNavigate();
  const myId = user?.role === "user" ? "profile-me" : user?.profileId;
  const matched = new Set(
    connections
      .filter((c) => c.status === "accepted")
      .flatMap((c) => [c.fromProfileId, c.toProfileId]),
  );
  const items = profiles
    .filter((p) => p.id !== myId)
    .filter((p) =>
      `${p.displayName} ${p.area} ${p.intro}`
        .toLowerCase()
        .includes(query.toLowerCase()),
    )
    .filter((p) => area === "All areas" || p.area === area)
    .filter(
      (p) =>
        type === "Any situation" ||
        (type === "Has a room"
          ? p.type === "has-room"
          : p.type === "need-room"),
    )
    .filter(
      (p) =>
        budget === "Any budget" ||
        (budget === "Under 2M"
          ? p.budget < 2e6
          : budget === "2–3M"
            ? p.budget >= 2e6 && p.budget < 3e6
            : p.budget >= 3e6),
    )
    .filter(
      (p) =>
        habit === "Any lifestyle" ||
        Object.values(p.habits || {}).some((v) =>
          String(v).toLowerCase().includes(habit.toLowerCase()),
        ),
    );
  return (
    <div className="page container">
      <div className="page-intro roommate-intro">
        <div>
          <span className="eyebrow">A LITTLE MORE THAN A ROOM</span>
          <h1>
            Find your <em>people.</em>
          </h1>
          <p>Shared spaces are better when the people in them just click.</p>
        </div>
        <button
          className="button button-primary"
          onClick={() =>
            user ? nav("/roommates/new") : nav("/login?next=/roommates/new")
          }
        >
          <Plus size={17} /> Create a profile
        </button>
      </div>
      <div className="roommate-banner">
        <div className="banner-symbol">
          <Sparkles />
        </div>
        <div>
          <strong>Good roommates start with good conversations.</strong>
          <span>
            Browse real people, see how your lifestyles line up, and start with
            a hello.
          </span>
        </div>
        <span className="banner-count">
          {profiles.length - 1}
          <small>people looking</small>
        </span>
      </div>
      <div className="search-panel">
        <label className="search-input">
          <Search size={19} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search names, neighborhoods, or interests"
          />
        </label>
        <div className="filter-controls">
          <label>
            <span>Neighborhood</span>
            <select value={area} onChange={(e) => setArea(e.target.value)}>
              <option>All areas</option>
              {areaList.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Situation</span>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {["Any situation", "Has a room", "Looking for a room"].map(
                (a) => (
                  <option key={a}>{a}</option>
                ),
              )}
            </select>
          </label>
          <label>
            <span>Budget / person</span>
            <select value={budget} onChange={(e) => setBudget(e.target.value)}>
              {["Any budget", "Under 2M", "2–3M", "Over 3M"].map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Lifestyle</span>
            <select value={habit} onChange={(e) => setHabit(e.target.value)}>
              {[
                "Any lifestyle",
                "no-smoking",
                "cat-friendly",
                "cooks-daily",
                "very-clean",
                "night-owl",
              ].map((a) => (
                <option key={a}>
                  {a === "Any lifestyle" ? a : a.replaceAll("-", " ")}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className="results-top">
        <span>
          <strong>{items.length}</strong> people who could feel like home
        </span>
      </div>
      {items.length ? (
        <div className="card-grid profile-results">
          {items.map((p) => (
            <ProfileCard key={p.id} profile={p} matched={matched.has(p.id)} />
          ))}
        </div>
      ) : (
        <Empty
          title="No matches this time"
          body="Try broadening your search to meet more people."
          action={() => {
            setQuery("");
            setArea("All areas");
            setType("Any situation");
            setBudget("Any budget");
            setHabit("Any lifestyle");
          }}
        />
      )}
      {toast && <Toast message="Your connection request is on its way." />}
    </div>
  );
}

function SimulatedPaymentPanel({
  amount = LISTING_FEE,
  method,
  setMethod,
  reference,
}) {
  const [copied, setCopied] = useState(false);
  function copyRef() {
    navigator.clipboard?.writeText(reference).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  return (
    <div className="payment-panel">
      <div className="demo-payment-banner" role="note">
        <ShieldCheck size={18} aria-hidden="true" />
        <span>
          <strong>Simulated payment (Demo):</strong> No real money will be
          charged. Do not transfer real funds.
        </span>
      </div>
      <div className="method-grid">
        {PAYMENT_METHODS.map((m) => {
          const Icon = m.icon;
          return (
            <button
              type="button"
              key={m.id}
              className={`method-card ${method === m.id ? "selected" : ""}`}
              onClick={() => setMethod(m.id)}
            >
              <span className="method-icon">
                <Icon size={19} aria-hidden="true" />
              </span>
              <div>
                <strong>{m.label}</strong>
                <small>{m.desc}</small>
              </div>
            </button>
          );
        })}
      </div>
      <div className="method-preview">
        {method === "vietqr" && (
          <div className="qr-preview">
            <div className="qr-mock-box" aria-label="Simulated QR code">
              <QrCode size={76} strokeWidth={1.6} aria-hidden="true" />
              <span>DEMO QR</span>
            </div>
            <div className="qr-details">
              <span className="eyebrow">SIMULATED VIETQR TRANSFER</span>
              <p>
                Bank: <strong>DemoBank Vietnam</strong>
              </p>
              <p>
                Account: <strong className="mono">0000 1234 5678</strong>
              </p>
              <p>
                Amount: <strong>{moneyExact(amount)}</strong>
              </p>
              <div className="ref-copy-row">
                <span>
                  Transfer note: <strong className="mono">{reference}</strong>
                </span>
                <button
                  type="button"
                  className="text-button"
                  onClick={copyRef}
                >
                  <Copy size={14} aria-hidden="true" />{" "}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          </div>
        )}
        {method === "momo" && (
          <div className="wallet-preview">
            <span className="wallet-badge">MoMo Demo</span>
            <div>
              <strong>Simulated MoMo confirmation</strong>
              <p>
                Click the confirm button below to simulate approving{" "}
                <strong>{moneyExact(amount)}</strong> in MoMo Wallet (ref{" "}
                <span className="mono">{reference}</span>).
              </p>
            </div>
          </div>
        )}
        {method === "bank-transfer" && (
          <dl className="receipt-grid">
            <div>
              <dt>Recipient</dt>
              <dd>TIMTRO LISTING DEMO</dd>
            </div>
            <div>
              <dt>Bank</dt>
              <dd>DemoBank (Simulated)</dd>
            </div>
            <div>
              <dt>Account number</dt>
              <dd className="mono">9999 8888 7777</dd>
            </div>
            <div>
              <dt>Transfer note</dt>
              <dd className="mono">{reference}</dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}

function NewRoom() {
  const { rooms, setRooms, listingPayments, setListingPayments, user } =
    useData();
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState("vietqr");
  const [processing, setProcessing] = useState(false);
  const [txCode] = useState(() => makeCode("TT-LIST"));
  const [form, setForm] = useState({
    title: "",
    area: "Cau Giay",
    address: "",
    price: "",
    size: "",
    amenities: "Wi-Fi, Air Conditioning",
    description: "",
    image: "",
    phone: "",
  });
  const [errors, setErrors] = useState({});

  if (user?.role !== "landlord") {
    return (
      <div className="container page form-page">
        <button className="back-link" onClick={() => nav("/rooms")}>
          <ArrowLeft size={16} /> Back to rooms
        </button>
        <Empty
          title="Landlord account required"
          body="Sign in with a Landlord account to post room listings, pay the 50,000 VND / 30 days listing fee (demo), and track approvals."
          action={() => nav("/login?next=/rooms/new")}
          button="Sign in as Landlord"
        />
      </div>
    );
  }

  function validateStep1(e) {
    e.preventDefault();
    const er = {};
    ["title", "address", "price", "size", "description", "phone"].forEach(
      (k) => {
        if (!String(form[k]).trim()) er[k] = "This field is required.";
      },
    );
    if (+form.price <= 0) er.price = "Enter a valid monthly price.";
    if (+form.size <= 0) er.size = "Enter a valid room size.";
    if (!/^0\d{9}$/.test(form.phone))
      er.phone = "Enter a valid 10-digit Vietnamese phone number.";
    setErrors(er);
    if (Object.keys(er).length) return;
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function confirmPayment() {
    if (processing) return;
    setProcessing(true);
    setTimeout(() => {
      const now = new Date().toISOString();
      const roomId = `room-${Date.now()}`;
      const room = {
        id: roomId,
        title: form.title.trim(),
        area: form.area,
        address: form.address.trim(),
        price: +form.price,
        size: +form.size,
        amenities: form.amenities
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        description: form.description.trim(),
        images: [form.image.trim() || areaImages[0]],
        contactPhone: form.phone.trim(),
        ownerId: user.id,
        listingFee: LISTING_FEE,
        durationDays: LISTING_DURATION_DAYS,
        paymentStatus: "paid",
        paymentMethod: method,
        paymentTxCode: txCode,
        approvedAt: null,
        expiresAt: null,
        renewalCount: 0,
        refund: null,
        rejectionReason: null,
        status: "pending",
        hidden: false,
        createdAt: now,
      };
      const payment = {
        id: `lpay-${Date.now()}`,
        txCode,
        roomId,
        roomTitle: room.title,
        ownerId: user.id,
        type: "new-listing",
        amount: LISTING_FEE,
        durationDays: LISTING_DURATION_DAYS,
        method,
        status: "paid",
        paidAt: now,
        refundStatus: null,
        refundTxCode: null,
        refundEtaAt: null,
      };
      setRooms([room, ...rooms]);
      setListingPayments([payment, ...listingPayments]);
      setProcessing(false);
      nav("/landlord?submitted=1");
    }, 600);
  }

  return (
    <div className="container page form-page">
      <button className="back-link" onClick={() => nav("/landlord")}>
        <ArrowLeft size={16} /> Back to My Listings
      </button>
      <div className="form-page-head">
        <span className="eyebrow">LANDLORD PORTAL</span>
        <h1>
          List your <em>room.</em>
        </h1>
        <p>
          Post your room, pay the simulated 50,000 VND / 30 days fee, and our
          Admin team will review it.
        </p>
      </div>
      <div className="stepper" aria-label="Listing submission steps">
        <div
          className={`step-item ${step === 1 ? "step-active" : "step-done"}`}
        >
          <span>{step > 1 ? <Check size={14} /> : "1"}</span>
          <strong>Listing details</strong>
        </div>
        <div className="step-line" />
        <div className={`step-item ${step === 2 ? "step-active" : ""}`}>
          <span>2</span>
          <strong>Pay 50,000 VND / 30 days</strong>
        </div>
        <div className="step-line" />
        <div className="step-item">
          <span>3</span>
          <strong>Admin review</strong>
        </div>
      </div>

      {step === 1 ? (
        <form className="listing-form" onSubmit={validateStep1}>
          <div className="fee-policy-box">
            <CreditCard size={18} aria-hidden="true" />
            <div>
              <strong>Listing fee: 50,000 VND / 30 days (Demo)</strong>
              <span>
                Your 30-day countdown only starts once Admin approves the
                listing. If rejected, 50,000 VND is refunded within 24 hours.
              </span>
            </div>
          </div>
          <div className="form-grid">
            <Field
              label="Listing title"
              required
              error={errors.title}
              id="room-title"
            >
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Bright studio near the university"
              />
            </Field>
            <Field label="Neighborhood" required id="room-area">
              <select
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
              >
                {areaList.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </Field>
            <Field
              label="Street address"
              required
              error={errors.address}
              id="room-address"
            >
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Street, ward, district"
                autoComplete="street-address"
              />
            </Field>
            <Field
              label="Monthly rent (VND)"
              required
              error={errors.price}
              id="room-price"
            >
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="e.g. 3500000"
              />
            </Field>
            <Field
              label="Room size (m²)"
              required
              error={errors.size}
              id="room-size"
            >
              <input
                type="number"
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
                placeholder="e.g. 24"
              />
            </Field>
            <Field
              label="Contact phone"
              required
              error={errors.phone}
              id="room-phone"
            >
              <input
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="0912345678"
              />
            </Field>
            <Field label="Amenities (comma separated)" id="room-amenities">
              <input
                value={form.amenities}
                onChange={(e) =>
                  setForm({ ...form, amenities: e.target.value })
                }
              />
            </Field>
            <Field label="Photo URL" id="room-image">
              <input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="Optional — we'll add a sample image"
              />
            </Field>
            <div className="full-field">
              <Field
                label="Description"
                required
                error={errors.description}
                id="room-desc"
              >
                <textarea
                  rows="5"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="What makes this room special?"
                />
              </Field>
            </div>
          </div>
          <div className="form-submit">
            <span>
              <ShieldCheck size={16} aria-hidden="true" /> 50,000 VND / 30 days
              (simulated) · Full refund within 24h if rejected ·{" "}
              <Link to="/privacy" className="inline-policy-link">
                No-data-selling policy
              </Link>
            </span>
            <button className="button button-primary">
              Continue to payment (50,000 VND) <ArrowRight size={16} />
            </button>
          </div>
        </form>
      ) : (
        <div className="listing-form">
          <div className="listing-payment-summary">
            <img
              src={form.image.trim() || areaImages[0]}
              alt={form.title}
              className="viewing-thumb"
            />
            <div>
              <span className="eyebrow">
                {form.area} · {money(+form.price)}/mo
              </span>
              <h3>{form.title}</h3>
              <p>{form.address}</p>
            </div>
            <div className="listing-payment-total">
              <small>Listing fee (30 days)</small>
              <strong>{moneyExact(LISTING_FEE)}</strong>
            </div>
          </div>
          <div className="policy-grid">
            <div>
              <CalendarClock size={16} aria-hidden="true" />
              <span>
                <strong>30-day timer</strong> begins only after Admin approves
              </span>
            </div>
            <div>
              <RotateCcw size={16} aria-hidden="true" />
              <span>
                <strong>Refund guarantee:</strong> 50,000 VND within 24h if
                rejected
              </span>
            </div>
            <div>
              <RefreshCw size={16} aria-hidden="true" />
              <span>
                <strong>Renewal:</strong> 50,000 VND / +30 days anytime
              </span>
            </div>
          </div>
          <SimulatedPaymentPanel
            amount={LISTING_FEE}
            method={method}
            setMethod={setMethod}
            reference={txCode}
          />
          <div className="form-submit">
            <button
              type="button"
              className="button button-outline"
              onClick={() => setStep(1)}
              disabled={processing}
            >
              <ArrowLeft size={16} /> Back to details
            </button>
            <button
              type="button"
              className="button button-primary"
              onClick={confirmPayment}
              disabled={processing}
            >
              {processing ? (
                "Processing demo payment…"
              ) : (
                <>
                  <Check size={16} /> Pay 50,000 VND & submit (Demo)
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function RenewListingModal({ room, close, onRenewed }) {
  const { rooms, setRooms, listingPayments, setListingPayments, user } =
    useData();
  const [method, setMethod] = useState("vietqr");
  const [processing, setProcessing] = useState(false);
  const [txCode] = useState(() => makeCode("TT-RENEW"));
  const expired = isRoomExpired(room);
  const currentDays = daysRemaining(room.expiresAt);
  const newExpiresAt = computeRenewedExpiry(room);

  function confirmRenewal() {
    if (processing) return;
    setProcessing(true);
    setTimeout(() => {
      const now = new Date().toISOString();
      setRooms(
        rooms.map((r) =>
          r.id === room.id
            ? {
                ...r,
                status: "published",
                hidden: false,
                expiresAt: newExpiresAt,
                renewalCount: (r.renewalCount || 0) + 1,
                lastRenewedAt: now,
              }
            : r,
        ),
      );
      const payment = {
        id: `lpay-${Date.now()}`,
        txCode,
        roomId: room.id,
        roomTitle: room.title,
        ownerId: user?.id || room.ownerId,
        type: "renewal",
        amount: LISTING_FEE,
        durationDays: LISTING_DURATION_DAYS,
        method,
        status: "paid",
        paidAt: now,
        refundStatus: null,
        refundTxCode: null,
        refundEtaAt: null,
      };
      setListingPayments([payment, ...listingPayments]);
      setProcessing(false);
      onRenewed(room, newExpiresAt);
    }, 600);
  }

  return (
    <Modal title="Renew listing (+30 days)" close={close} wide>
      <div className="renew-summary">
        <div>
          <strong>{room.title}</strong>
          <small>
            {expired
              ? `Expired on ${formatDate(room.expiresAt)} · Renewing puts it back live immediately`
              : `${currentDays} day${currentDays === 1 ? "" : "s"} left (current expiry: ${formatDate(room.expiresAt)})`}
          </small>
        </div>
        <div className="renew-dates">
          <span>
            New expiry: <strong>{formatDate(newExpiresAt)}</strong>
          </span>
          <strong className="renew-price">{moneyExact(LISTING_FEE)}</strong>
        </div>
      </div>
      <SimulatedPaymentPanel
        amount={LISTING_FEE}
        method={method}
        setMethod={setMethod}
        reference={txCode}
      />
      <div className="modal-footer-actions">
        <button
          type="button"
          className="button button-outline"
          onClick={close}
          disabled={processing}
        >
          Cancel
        </button>
        <button
          type="button"
          className="button button-primary"
          onClick={confirmRenewal}
          disabled={processing}
        >
          {processing ? (
            "Processing demo renewal…"
          ) : (
            <>
              <RefreshCw size={15} /> Confirm renewal · 50,000 VND (Demo)
            </>
          )}
        </button>
      </div>
    </Modal>
  );
}

function LandlordPage() {
  const { rooms, listingPayments, user } = useData();
  const nav = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState("all");
  const [renewRoom, setRenewRoom] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (user?.role !== "landlord") {
      nav("/login?next=/landlord", { replace: true });
    }
  }, [user, nav]);

  useEffect(() => {
    if (new URLSearchParams(location.search).get("submitted") === "1") {
      setToast(
        "Listing fee paid (Demo) & submitted! Your 30-day countdown starts once Admin approves.",
      );
      const t = setTimeout(() => setToast(""), 4500);
      return () => clearTimeout(t);
    }
  }, [location.search]);

  if (user?.role !== "landlord") return null;

  const myRooms = rooms.filter((r) => r.ownerId === user.id);
  const myPayments = listingPayments.filter((p) => p.ownerId === user.id);
  const activeRooms = myRooms.filter((r) => isRoomPublic(r));
  const pendingRooms = myRooms.filter((r) => r.status === "pending");
  const expiredRooms = myRooms.filter(
    (r) => r.status === "published" && isRoomExpired(r),
  );
  const rejectedRooms = myRooms.filter((r) => r.status === "rejected");

  const filteredRooms =
    tab === "active"
      ? activeRooms
      : tab === "pending"
        ? pendingRooms
        : tab === "expired"
          ? expiredRooms
          : tab === "rejected"
            ? rejectedRooms
            : myRooms;

  return (
    <div className="container page">
      <div className="page-intro">
        <div>
          <span className="eyebrow">LANDLORD STUDIO</span>
          <h1>
            My <em>listings.</em>
          </h1>
          <p>
            Post rooms for 50,000 VND / 30 days, renew before expiry, and track
            approvals or refunds.
          </p>
        </div>
        <Link to="/rooms/new" className="button button-primary">
          <Plus size={17} /> Post a room
        </Link>
      </div>

      <div className="admin-stats admin-stats-4">
        <div>
          <span>Approved (Active)</span>
          <strong>{activeRooms.length}</strong>
        </div>
        <div>
          <span>Pending review</span>
          <strong>{pendingRooms.length}</strong>
        </div>
        <div>
          <span>Expired</span>
          <strong>{expiredRooms.length}</strong>
        </div>
        <div>
          <span>Rejected / Refunds</span>
          <strong>{rejectedRooms.length}</strong>
        </div>
      </div>

      <div className="tabs admin-tabs">
        {[
          ["all", "All listings", myRooms.length],
          ["active", "Approved", activeRooms.length],
          ["pending", "Pending", pendingRooms.length],
          ["expired", "Expired", expiredRooms.length],
          ["rejected", "Rejected", rejectedRooms.length],
          ["transactions", "Transactions", myPayments.length],
        ].map(([key, label, count]) => (
          <button
            key={key}
            className={tab === key ? "active" : ""}
            onClick={() => setTab(key)}
          >
            {label} <span>{count}</span>
          </button>
        ))}
      </div>

      {tab === "transactions" ? (
        <div className="tx-list">
          {myPayments.length ? (
            myPayments.map((p) => (
              <div className="tx-row" key={p.id}>
                <div>
                  <div className="tx-title-row">
                    <strong>{p.roomTitle}</strong>
                    <span className="tx-type-pill">
                      {p.type === "renewal"
                        ? "30-day renewal"
                        : "New listing"}
                    </span>
                    {p.refundStatus === "processing" && (
                      <span className="status-pill status-refunding">
                        Refund within 24h
                      </span>
                    )}
                    {p.refundStatus === "refunded" && (
                      <span className="status-pill status-refunded">
                        Refunded (Demo)
                      </span>
                    )}
                  </div>
                  <small>
                    <span className="mono">{p.txCode}</span> ·{" "}
                    {methodLabel(p.method)} · {formatDateTime(p.paidAt)}
                    {p.refundTxCode ? (
                      <>
                        {" "}
                        · Refund ref:{" "}
                        <span className="mono">{p.refundTxCode}</span>
                      </>
                    ) : null}
                  </small>
                </div>
                <div className="tx-amount">
                  <strong>{moneyExact(p.amount)}</strong>
                  <small>{p.durationDays} days</small>
                </div>
              </div>
            ))
          ) : (
            <Empty
              title="No listing payments yet"
              body="Payments for new listings and renewals will appear here."
            />
          )}
        </div>
      ) : (
        <div className="admin-list">
          {filteredRooms.length ? (
            filteredRooms.map((r) => {
              const badge = listingStatusBadge(r);
              const left = daysRemaining(r.expiresAt);
              const expired = isRoomExpired(r);
              return (
                <div className="admin-card landlord-card" key={r.id}>
                  <img
                    src={r.images?.[0] || areaImages[0]}
                    alt={r.title}
                    loading="lazy"
                  />
                  <div className="admin-card-info">
                    <span className="eyebrow">
                      {r.area} · {money(r.price)}/mo
                    </span>
                    <h3>
                      <Link to={`/rooms/${r.id}`}>{r.title}</Link>
                    </h3>
                    <p>{r.address}</p>
                    <div className="landlord-meta-row">
                      <span className={`status-pill status-${badge.key}`}>
                        {badge.label}
                      </span>
                      {r.status === "pending" && (
                        <small className="expiry-meta">
                          <Clock3 size={13} aria-hidden="true" /> Paid 50,000
                          VND · 30-day timer starts once approved
                        </small>
                      )}
                      {r.status === "published" && !r.hidden && !expired && (
                        <small
                          className={`expiry-meta ${left !== null && left <= 5 ? "expiry-soon" : ""}`}
                        >
                          <CalendarClock size={13} aria-hidden="true" /> Live ·{" "}
                          {left} day{left === 1 ? "" : "s"} left (expires{" "}
                          {formatDate(r.expiresAt)})
                        </small>
                      )}
                      {r.status === "published" && expired && (
                        <small className="expiry-meta expiry-over">
                          <AlertCircle size={13} aria-hidden="true" /> Expired
                          on {formatDate(r.expiresAt)} · Hidden from search
                        </small>
                      )}
                    </div>
                    {r.status === "rejected" && (
                      <div
                        className={`refund-box ${r.refund?.status === "refunded" ? "refund-box-done" : ""}`}
                      >
                        {r.rejectionReason && (
                          <p>
                            <strong>Reason:</strong> {r.rejectionReason}
                          </p>
                        )}
                        <div className="refund-box-foot">
                          {r.refund?.status === "refunded" ? (
                            <>
                              <CheckCircle2 size={15} aria-hidden="true" />
                              <span>
                                <strong>50,000 VND refunded (Demo)</strong> ·
                                Ref{" "}
                                <span className="mono">{r.refund.txCode}</span>
                              </span>
                            </>
                          ) : (
                            <>
                              <RotateCcw size={15} aria-hidden="true" />
                              <span>
                                <strong>50,000 VND refund within 24h</strong> ·
                                Est. by{" "}
                                {formatDateTime(r.refund?.etaAt || r.rejectedAt)}{" "}
                                · Ref{" "}
                                <span className="mono">
                                  {r.refund?.txCode || "—"}
                                </span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="admin-card-actions landlord-actions">
                    {r.status === "published" && !r.hidden && !expired && (
                      <>
                        <Link
                          to={`/rooms/${r.id}`}
                          className="button button-outline"
                        >
                          View
                        </Link>
                        <button
                          type="button"
                          className="button button-primary"
                          onClick={() => setRenewRoom(r)}
                        >
                          <RefreshCw size={14} /> Renew (+30 days)
                        </button>
                      </>
                    )}
                    {r.status === "published" && expired && (
                      <button
                        type="button"
                        className="button button-primary"
                        onClick={() => setRenewRoom(r)}
                      >
                        <RefreshCw size={14} /> Renew (50,000 VND)
                      </button>
                    )}
                    {r.status === "pending" && (
                      <Link
                        to={`/rooms/${r.id}`}
                        className="button button-outline"
                      >
                        Preview
                      </Link>
                    )}
                    {r.status === "rejected" && (
                      <Link to="/rooms/new" className="button button-outline">
                        Post revised
                      </Link>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <Empty
              title="No listings in this tab"
              body="Post a room listing to start reaching tenants on TimTro."
              action={() => nav("/rooms/new")}
              button="Post a room"
            />
          )}
        </div>
      )}

      {renewRoom && (
        <RenewListingModal
          room={renewRoom}
          close={() => setRenewRoom(null)}
          onRenewed={(_room, newExpiry) => {
            setRenewRoom(null);
            setToast(
              `Listing renewed! Active until ${formatDate(newExpiry)} (Demo).`,
            );
            setTimeout(() => setToast(""), 4200);
          }}
        />
      )}
      {toast && <Toast message={toast} />}
    </div>
  );
}

function NewProfile() {
  const { profiles, setProfiles, connections, setConnections, user, setUser } =
    useData();
  const nav = useNavigate();
  const [type, setType] = useState("need-room");
  const [form, setForm] = useState({
    name: "",
    area: "Cau Giay",
    budget: "",
    moveInDate: "",
    phone: "",
    intro: "",
    sleep: "early",
    smoking: "no-smoking",
    pets: "no-pets",
    cooking: "occasional",
    cleanliness: "very-clean",
    guests: "rarely",
    roomRent: "",
    costPerPerson: "",
    slotsLeft: "1",
    size: "",
    amenities: "Wi-Fi, Air Conditioning",
    roomInfo: "",
  });
  const [errors, setErrors] = useState({});
  function submit(e) {
    e.preventDefault();
    const er = {};
    ["name", "budget", "moveInDate", "phone", "intro"].forEach((k) => {
      if (!String(form[k]).trim()) er[k] = "This field is required.";
    });
    if (!/^0\d{9}$/.test(form.phone))
      er.phone = "Enter a valid 10-digit Vietnamese phone number.";
    if (
      type === "has-room" &&
      (!form.roomRent || !form.costPerPerson || !form.roomInfo)
    )
      er.roomInfo = "Complete your room details and rent information.";
    setErrors(er);
    if (Object.keys(er).length) return;
    const p = {
      id: `profile-${Date.now()}`,
      ownerId: user?.id || "user-demo",
      displayName: form.name,
      avatar: `https://i.pravatar.cc/180?u=${encodeURIComponent(form.name)}`,
      type,
      area: form.area,
      budget: +form.budget,
      moveInDate: form.moveInDate,
      habits: {
        sleep: form.sleep,
        smoking: form.smoking,
        pets: form.pets,
        cooking: form.cooking,
        cleanliness: form.cleanliness,
        guests: form.guests,
      },
      phone: form.phone,
      intro: form.intro,
      ...(type === "has-room"
        ? {
            roomRent: +form.roomRent,
            costPerPerson: +form.costPerPerson,
            slotsLeft: +form.slotsLeft,
            roomInfo: {
              size: +form.size,
              amenities: form.amenities.split(",").map((s) => s.trim()),
              description: form.roomInfo,
            },
          }
        : {}),
    };
    setProfiles([p, ...profiles]);
    setConnections([
      {
        id: `conn-demo-${Date.now()}`,
        fromProfileId: "profile-3",
        toProfileId: p.id,
        message: `Hi ${form.name}! Your home preferences sound thoughtful. Would you like to connect?`,
        status: "pending",
        createdAt: new Date().toISOString(),
      },
      ...connections,
    ]);
    if (user) setUser({ ...user, profileId: p.id });
    nav(`/roommates/${p.id}`);
  }
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  return (
    <div className="container page form-page">
      <button className="back-link" onClick={() => nav("/roommates")}>
        <ArrowLeft size={16} /> Back to roommates
      </button>
      <div className="form-page-head">
        <span className="eyebrow">LET'S FIND YOUR PEOPLE</span>
        <h1>
          Create your <em>profile.</em>
        </h1>
        <p>A little about you helps the right person find you.</p>
      </div>
      <form className="listing-form" onSubmit={submit}>
        <h3>What's your situation?</h3>
        <div className="choice-grid">
          <button
            type="button"
            className={`choice-card ${type === "need-room" ? "selected" : ""}`}
            onClick={() => setType("need-room")}
          >
            <span className="choice-icon">
              <Search />
            </span>
            <strong>Looking for a room</strong>
            <small>Find a space and someone to share it with.</small>
          </button>
          <button
            type="button"
            className={`choice-card ${type === "has-room" ? "selected" : ""}`}
            onClick={() => setType("has-room")}
          >
            <span className="choice-icon">
              <HomeIcon />
            </span>
            <strong>I have a room</strong>
            <small>Find a lovely person to share your space.</small>
          </button>
        </div>
        <div className="form-grid">
          <Field label="Name or nickname" required error={errors.name} id="profile-name">
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="What should people call you?"
              autoComplete="name"
            />
          </Field>
          <Field label="Neighborhood" required id="profile-area">
            <select
              value={form.area}
              onChange={(e) => set("area", e.target.value)}
            >
              {areaList.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
          <Field
            label="Monthly budget per person (VND)"
            required
            error={errors.budget}
            id="profile-budget"
          >
            <input
              type="number"
              value={form.budget}
              onChange={(e) => set("budget", e.target.value)}
              placeholder="e.g. 2500000"
            />
          </Field>
          <Field label="Target move-in date" required error={errors.moveInDate} id="profile-movein">
            <input
              type="date"
              value={form.moveInDate}
              onChange={(e) => set("moveInDate", e.target.value)}
            />
          </Field>
          {type === "has-room" && (
            <>
              <Field label="Total monthly rent (VND)" required id="profile-roomrent">
                <input
                  type="number"
                  value={form.roomRent}
                  onChange={(e) => set("roomRent", e.target.value)}
                  placeholder="e.g. 5000000"
                />
              </Field>
              <Field label="Your share per person (VND)" required id="profile-costperson">
                <input
                  type="number"
                  value={form.costPerPerson}
                  onChange={(e) => set("costPerPerson", e.target.value)}
                  placeholder="e.g. 2500000"
                />
              </Field>
              <Field label="Open spots" id="profile-slots">
                <input
                  type="number"
                  min="1"
                  value={form.slotsLeft}
                  onChange={(e) => set("slotsLeft", e.target.value)}
                />
              </Field>
              <Field label="Room size (m²)" id="profile-size">
                <input
                  type="number"
                  value={form.size}
                  onChange={(e) => set("size", e.target.value)}
                  placeholder="e.g. 30"
                />
              </Field>
              <Field label="Amenities" id="profile-amenities">
                <input
                  value={form.amenities}
                  onChange={(e) => set("amenities", e.target.value)}
                />
              </Field>
              <div className="full-field">
                <Field label="About the room" required error={errors.roomInfo} id="profile-roominfo">
                  <textarea
                    rows="3"
                    value={form.roomInfo}
                    onChange={(e) => set("roomInfo", e.target.value)}
                    placeholder="Describe the room and living arrangement"
                  />
                </Field>
              </div>
            </>
          )}
          {Object.entries(habitNames).map(([k, label]) => (
            <Field key={k} label={label} id={`profile-habit-${k}`}>
              <select value={form[k]} onChange={(e) => set(k, e.target.value)}>
                {habitOptions(k).map((o) => (
                  <option key={o} value={o}>
                    {o.replaceAll("-", " ")}
                  </option>
                ))}
              </select>
            </Field>
          ))}
          <Field label="Contact phone" required error={errors.phone} id="profile-phone">
            <input
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              placeholder="0912345678"
            />
          </Field>
          <div className="full-field">
            <Field label="A little about you" required error={errors.intro} id="profile-intro">
              <textarea
                rows="4"
                value={form.intro}
                onChange={(e) => set("intro", e.target.value)}
                placeholder="What do you enjoy? What kind of home are you hoping for?"
              />
            </Field>
          </div>
        </div>
        <div className="form-submit">
          <span>
            <ShieldCheck size={16} aria-hidden="true" /> We never sell your data
            — demo details stay on this device.{" "}
            <Link to="/privacy" className="inline-policy-link">
              Privacy policy
            </Link>
          </span>
          <button className="button button-primary">
            Publish my profile <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
function habitOptions(key) {
  return (
    {
      sleep: ["early", "night-owl", "flexible"],
      smoking: ["no-smoking", "smoker", "occasionally"],
      pets: ["no-pets", "cat-friendly", "dog-friendly", "has-pets"],
      cooking: ["cooks-daily", "occasional", "rarely"],
      cleanliness: ["very-clean", "tidy", "relaxed"],
      guests: ["rarely", "sometimes", "often"],
    }[key] || []
  );
}

function ProfileDetail() {
  const { id } = useParams();
  const { profiles, connections, setConnections, user } = useData();
  const nav = useNavigate();
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const p = profiles.find((x) => x.id === id);
  if (!p) return <NotFound />;
  const mine =
    profiles.find((x) => x.id === user?.profileId) ||
    profiles.find((x) => x.id === "profile-me") ||
    profiles.find((x) => x.ownerId === user?.id);
  const relation = connections.find(
    (c) =>
      (c.fromProfileId === mine?.id && c.toProfileId === p.id) ||
      (c.toProfileId === mine?.id && c.fromProfileId === p.id),
  );
  const compat = mine ? calculateCompatibility(mine, p) : null;
  const criteria = [
    ...(compat?.matches || []).map((c) => ({ label: c.label, match: true })),
    ...(compat?.mismatches || []).map((c) => ({
      label: c.label,
      match: false,
    })),
  ];
  const handle = () => {
    if (!user) {
      nav("/login");
      return;
    }
    if (relation?.status === "accepted") {
      nav(`/chat/${relation.id}`);
      return;
    }
    if (relation?.status === "pending") return;
    setModal(true);
  };
  return (
    <div className="container page detail-page">
      <button className="back-link" onClick={() => nav("/roommates")}>
        <ArrowLeft size={16} /> Back to people
      </button>
      <div className="profile-detail-card">
        <div className="profile-detail-head">
          <img className="avatar avatar-xl" src={p.avatar} alt="" />
          <div>
            <span className="eyebrow">
              {p.type === "has-room" ? "HAS A ROOM" : "LOOKING FOR A ROOM"}
            </span>
            <h1>{p.displayName}</h1>
            <p>
              <MapPin size={16} />
              {p.area}, Hanoi <span>·</span> Moving{" "}
              {new Date(p.moveInDate).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <button
            className={`button ${relation?.status === "accepted" ? "button-outline" : "button-primary"}`}
            onClick={handle}
          >
            {relation?.status === "accepted" ? (
              <>
                <MessageCircle size={17} /> Message
              </>
            ) : relation?.status === "pending" ? (
              <>
                <Clock3 size={17} /> Awaiting response
              </>
            ) : relation?.status === "rejected" ? (
              <>
                <X size={17} /> Request declined
              </>
            ) : (
              <>
                Say hello <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
        <div className="profile-detail-body">
          <article>
            <section>
              <h2>A little about {p.displayName.split(" ")[0]}</h2>
              <p>{p.intro}</p>
            </section>
            <section>
              <h2>Looking for</h2>
              <div className="detail-facts">
                <span>
                  <MapPin />
                  {p.area}
                </span>
                <span>
                  <KeyRound />
                  Up to {money(p.budget)} / person
                </span>
                <span>
                  <Clock3 />
                  Move-in{" "}
                  {new Date(p.moveInDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            </section>
            {p.type === "has-room" && (
              <section>
                <h2>The room</h2>
                <p>{p.roomInfo?.description}</p>
                <div className="amenity-list">
                  {p.roomInfo?.amenities?.map((a) => (
                    <span key={a}>
                      <Check size={15} />
                      {a}
                    </span>
                  ))}
                </div>
              </section>
            )}
            <section>
              <h2>Life at home</h2>
              <div className="habit-grid">
                {Object.entries(p.habits || {}).map(([k, v]) => (
                  <div key={k}>
                    <small>{habitNames[k]}</small>
                    <strong>{String(v).replaceAll("-", " ")}</strong>
                  </div>
                ))}
              </div>
            </section>
          </article>
          <aside className="compat-card">
            <span className="eyebrow">THE ROOMMATE CHEMISTRY</span>
            {mine ? (
              <>
                <div className="compat-score">
                  {compat?.score || 0}
                  <small>%</small>
                </div>
                <h3>
                  {(compat?.score || 0) >= 80
                    ? "You might just click."
                    : (compat?.score || 0) >= 60
                      ? "Looking promising."
                      : "A good place to start."}
                </h3>
                <p>
                  Based on your areas, budgets, timing, and day-to-day habits.
                </p>
                <div className="compat-factors">
                  {criteria.slice(0, 6).map((c, i) => (
                    <span
                      key={i}
                      className={c.match ? "factor-good" : "factor-miss"}
                    >
                      {c.match ? <Check size={14} /> : <X size={14} />}{" "}
                      {c.label}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="compat-placeholder">
                  <Sparkles />
                </div>
                <h3>Your match story starts here.</h3>
                <p>
                  Create your own profile to see how your lifestyles line up.
                </p>
                <Link
                  className="button button-primary button-full"
                  to="/roommates/new"
                >
                  Create my profile
                </Link>
              </>
            )}
          </aside>
        </div>
      </div>
      {modal && (
        <ConnectionModal
          profile={p}
          close={() => setModal(false)}
          send={(message) => {
            const c = {
              id: `conn-${Date.now()}`,
              fromProfileId: mine?.id || "profile-me",
              toProfileId: p.id,
              message,
              status: "pending",
              createdAt: new Date().toISOString(),
            };
            setConnections([c, ...connections]);
            setModal(false);
            setToast(true);
            setTimeout(() => setToast(false), 3200);
          }}
        />
      )}
      {toast && (
        <Toast message="Connection request sent. Chat unlocks if they accept." />
      )}
    </div>
  );
}
function ConnectionModal({ profile, close, send }) {
  const [message, setMessage] = useState("");
  return (
    <Modal
      title={`Say hello to ${profile.displayName.split(" ")[0]}`}
      close={close}
    >
      <p className="modal-copy">
        A thoughtful first note makes all the difference. Keep it warm and under
        240 characters.
      </p>
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (message.trim()) send(message.trim());
        }}
      >
        <Field label="Your opening message" required>
          <textarea
            rows="5"
            maxLength={240}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Hi! I noticed we both love a peaceful home..."
          />
        </Field>
        <small className="char-count">{message.length}/240</small>
        <button
          className="button button-primary button-full"
          disabled={!message.trim()}
        >
          Send connection request <Send size={16} />
        </button>
      </form>
    </Modal>
  );
}

function ConnectionsPage() {
  const { connections, setConnections, profiles, user } = useData();
  const [tab, setTab] = useState("received");
  const me =
    profiles.find((p) => p.id === "profile-me") ||
    profiles.find((p) => p.ownerId === user?.id) ||
    profiles[0];
  const shown = connections.filter((c) =>
    tab === "received" ? c.toProfileId === me?.id : c.fromProfileId === me?.id,
  );
  function respond(c, status) {
    setConnections(
      connections.map((x) => (x.id === c.id ? { ...x, status } : x)),
    );
  }
  return (
    <div className="container page">
      <div className="page-intro">
        <div>
          <span className="eyebrow">YOUR PEOPLE, IN ONE PLACE</span>
          <h1>Connections.</h1>
          <p>Every great share-house starts with a hello.</p>
        </div>
      </div>
      <div className="tabs">
        <button
          className={tab === "received" ? "active" : ""}
          onClick={() => setTab("received")}
        >
          Requests received{" "}
          <span>
            {
              connections.filter(
                (c) => c.toProfileId === me?.id && c.status === "pending",
              ).length
            }
          </span>
        </button>
        <button
          className={tab === "sent" ? "active" : ""}
          onClick={() => setTab("sent")}
        >
          Requests sent
        </button>
      </div>
      <div className="connection-list">
        {shown.length ? (
          shown.map((c) => {
            const other = profiles.find(
              (p) =>
                p.id ===
                (c.fromProfileId === me?.id ? c.toProfileId : c.fromProfileId),
            );
            return (
              <div className="connection-card" key={c.id}>
                <img
                  className="avatar avatar-large"
                  src={other?.avatar}
                  alt=""
                />
                <div className="connection-info">
                  <h3>
                    {other?.displayName || "TimTro member"}{" "}
                    <span className={`status-pill status-${c.status}`}>
                      {c.status}
                    </span>
                  </h3>
                  <p>{c.message}</p>
                  <small>
                    <MapPin size={13} />
                    {other?.area} · {new Date(c.createdAt).toLocaleDateString()}
                  </small>
                </div>
                {tab === "received" && c.status === "pending" ? (
                  <div className="connection-actions">
                    <button
                      className="button button-outline"
                      onClick={() => respond(c, "rejected")}
                    >
                      Pass
                    </button>
                    <button
                      className="button button-primary"
                      onClick={() => respond(c, "accepted")}
                    >
                      <Check size={15} /> Accept
                    </button>
                  </div>
                ) : c.status === "pending" ? (
                  <button
                    className="button button-outline"
                    onClick={() =>
                      respond(c, Math.random() > 0.5 ? "accepted" : "rejected")
                    }
                  >
                    Simulate response
                  </button>
                ) : c.status === "accepted" ? (
                  <Link className="button button-primary" to={`/chat/${c.id}`}>
                    <MessageCircle size={16} /> Message
                  </Link>
                ) : null}
              </div>
            );
          })
        ) : (
          <Empty
            title="No connection requests yet"
            body="When someone reaches out, you'll find them here."
          />
        )}
      </div>
    </div>
  );
}
function ChatPage() {
  const { id } = useParams();
  const { connections, profiles, messages, setMessages, user } = useData();
  const c = connections.find((x) => x.id === id && x.status === "accepted");
  const nav = useNavigate();
  const [text, setText] = useState("");
  if (!c)
    return (
      <div className="container page">
        <Empty
          title="This chat is not available"
          body="A conversation opens after a connection is accepted."
          action={() => nav("/connections")}
          button="Go to connections"
        />
      </div>
    );
  const me =
    profiles.find((p) => p.id === "profile-me") ||
    profiles.find((p) => p.ownerId === user?.id);
  const otherId = c.fromProfileId === me?.id ? c.toProfileId : c.fromProfileId;
  const other = profiles.find((p) => p.id === otherId);
  const thread = messages.filter((m) => m.connectionId === id);
  function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    const msg = {
      id: `msg-${Date.now()}`,
      connectionId: id,
      senderProfileId: me?.id || "profile-me",
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };
    setMessages([...messages, msg]);
    setText("");
  }
  return (
    <div className="container page chat-page">
      <button className="back-link" onClick={() => nav("/connections")}>
        <ArrowLeft size={16} /> All connections
      </button>
      <div className="chat-window">
        <div className="chat-head">
          <img className="avatar avatar-small" src={other?.avatar} alt="" />
          <div>
            <strong>{other?.displayName}</strong>
            <small>
              <span className="online-dot" /> Connected on TimTro
            </small>
          </div>
          <button className="icon-button" aria-label="More options">
            <ChevronDown size={19} />
          </button>
        </div>
        <div className="chat-context">
          <span className="eyebrow">A NEW CONNECTION</span>
          <p>
            You and {other?.displayName} are connected. Get to know each other
            and see where it goes.
          </p>
        </div>
        <div className="message-list">
          {thread.length ? (
            thread.map((m) => (
              <div
                className={`message-row ${m.senderProfileId === me?.id ? "message-mine" : ""}`}
                key={m.id}
              >
                <div className="message-bubble">
                  {m.text}
                  <small>
                    {new Date(m.createdAt).toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </small>
                </div>
              </div>
            ))
          ) : (
            <p className="chat-empty">Say hello to start your conversation.</p>
          )}
        </div>
        <form className="chat-compose" onSubmit={send}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a thoughtful hello…"
          />
          <button aria-label="Send message" disabled={!text.trim()}>
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}

function Login() {
  const { setUser } = useData();
  const nav = useNavigate();
  const location = useLocation();
  const next = new URLSearchParams(location.search).get("next") || "/";
  const [email, setEmail] = useState("user@timtro.demo");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    if (email === "user@timtro.demo" && password === "123456") {
      setUser({
        id: "user-demo",
        name: "Alex Nguyen",
        email,
        role: "user",
        profileId: "profile-me",
        avatar:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
      });
      nav(next);
    } else if (email === "landlord@timtro.demo" && password === "123456") {
      setUser({
        id: "landlord-demo",
        name: "Mr. Tuan",
        email,
        role: "landlord",
        avatar:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
      });
      nav(next && next !== "/" ? next : "/landlord");
    } else if (email === "admin@timtro.demo" && password === "admin123") {
      setUser({
        id: "admin-demo",
        name: "Jamie",
        email,
        role: "admin",
        avatar:
          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
      });
      nav("/admin");
    } else setError("That email and password do not match our demo accounts.");
  }
  return (
    <div className="login-page">
      <div className="login-art">
        <div className="login-art-copy">
          <Logo light />
          <span className="eyebrow">A HOME FOR NEW BEGINNINGS</span>
          <h2>
            More than a room.
            <br />A place to <em>belong.</em>
          </h2>
          <p>Find your space, meet your people, and start the next chapter.</p>
        </div>
        <img
          src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85"
          alt="Comfortable sunlit home"
        />
      </div>
      <div className="login-form-wrap">
        <Link className="back-link" to="/">
          <ArrowLeft size={16} /> Back home
        </Link>
        <div className="login-form-inner">
          <span className="eyebrow">WELCOME TO TIMTRO</span>
          <h1>
            Come on <em>in.</em>
          </h1>
          <p>Sign in to keep finding your place.</p>
          <form className="form-stack" onSubmit={submit}>
            <Field label="Email address" id="login-email">
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Field label="Password" id="login-password">
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
            {error && <p className="login-error" role="alert">{error}</p>}
            <button className="button button-primary button-full">
              Sign in <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
          <div className="demo-accounts">
            <strong>Quick Demo Sign In</strong>
            <button
              type="button"
              className="demo-account-btn"
              onClick={() => {
                setEmail("user@timtro.demo");
                setPassword("123456");
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                alt="Alex Nguyen"
                className="avatar avatar-small"
              />
              <div className="demo-account-info">
                <span className="demo-account-name">
                  Alex Nguyen <span className="demo-badge">User</span>
                </span>
                <span className="demo-account-cred">user@timtro.demo / 123456</span>
              </div>
            </button>
            <button
              type="button"
              className="demo-account-btn"
              onClick={() => {
                setEmail("landlord@timtro.demo");
                setPassword("123456");
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80"
                alt="Mr. Tuan Landlord"
                className="avatar avatar-small"
              />
              <div className="demo-account-info">
                <span className="demo-account-name">
                  Mr. Tuan{" "}
                  <span className="demo-badge demo-badge-landlord">
                    Landlord
                  </span>
                </span>
                <span className="demo-account-cred">
                  landlord@timtro.demo / 123456
                </span>
              </div>
            </button>
            <button
              type="button"
              className="demo-account-btn"
              onClick={() => {
                setEmail("admin@timtro.demo");
                setPassword("admin123");
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80"
                alt="Jamie Admin"
                className="avatar avatar-small"
              />
              <div className="demo-account-info">
                <span className="demo-account-name">
                  Jamie <span className="demo-badge demo-badge-admin">Admin</span>
                </span>
                <span className="demo-account-cred">admin@timtro.demo / admin123</span>
              </div>
            </button>
          </div>
        </div>
        <div className="login-foot">
          <ShieldCheck size={13} aria-hidden="true" /> We never sell your data ·{" "}
          <Link to="/privacy" className="inline-policy-link">
            Data Privacy Policy
          </Link>
        </div>
      </div>
    </div>
  );
}

function RejectListingModal({ room, close, onConfirm }) {
  const [reason, setReason] = useState(REJECT_REASONS[0]);
  return (
    <Modal title="Reject listing & refund" close={close}>
      <p className="modal-copy">
        Select or enter a reason for rejecting <strong>{room.title}</strong>.
      </p>
      <div className="fee-policy-box fee-policy-warn">
        <RotateCcw size={18} aria-hidden="true" />
        <div>
          <strong>Automatic 24-hour refund</strong>
          <span>
            Rejecting this listing will initiate a simulated{" "}
            <strong>{moneyExact(room.listingFee || LISTING_FEE)}</strong> refund
            to the landlord within 24 hours.
          </span>
        </div>
      </div>
      <div className="reason-chips">
        {REJECT_REASONS.map((r) => (
          <button
            type="button"
            key={r}
            className={`reason-chip ${reason === r ? "selected" : ""}`}
            onClick={() => setReason(r)}
          >
            {r}
          </button>
        ))}
      </div>
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (reason.trim()) onConfirm(reason.trim());
        }}
      >
        <Field label="Reason shown to landlord" required id="reject-reason">
          <textarea
            rows="3"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why this listing cannot be approved..."
          />
        </Field>
        <div className="modal-footer-actions">
          <button
            type="button"
            className="button button-outline"
            onClick={close}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="button button-primary"
            disabled={!reason.trim()}
          >
            Reject & initiate 24h refund
          </button>
        </div>
      </form>
    </Modal>
  );
}

function AdminPage() {
  const { rooms, setRooms, listingPayments, setListingPayments, user } =
    useData();
  const nav = useNavigate();
  const [tab, setTab] = useState("pending");
  const [rejectTarget, setRejectTarget] = useState(null);
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (user?.role !== "admin") nav("/login?next=/admin", { replace: true });
  }, [user, nav]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3800);
  };

  const tabCount = (k) =>
    rooms.filter((r) =>
      k === "hidden"
        ? r.hidden
        : k === "expired"
          ? r.status === "published" && isRoomExpired(r)
          : k === "published"
            ? r.status === "published" && !r.hidden && !isRoomExpired(r)
            : r.status === k,
    ).length;

  const filtered = rooms.filter((r) =>
    tab === "hidden"
      ? r.hidden
      : tab === "expired"
        ? r.status === "published" && isRoomExpired(r)
        : tab === "published"
          ? r.status === "published" && !r.hidden && !isRoomExpired(r)
          : r.status === tab,
  );

  function update(id, patch) {
    setRooms(rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  function approveRoom(room) {
    const now = new Date().toISOString();
    const expiresAt = new Date(
      Date.now() + LISTING_DURATION_DAYS * DAY_MS,
    ).toISOString();
    update(room.id, {
      status: "published",
      hidden: false,
      approvedAt: now,
      expiresAt,
      rejectionReason: null,
      refund: null,
    });
    showToast("Listing approved! Live on TimTro for 30 days.");
  }

  function rejectRoom(room, reason) {
    const now = new Date().toISOString();
    const refund = {
      amount: room.listingFee || LISTING_FEE,
      status: "processing",
      requestedAt: now,
      etaAt: new Date(Date.now() + DAY_MS).toISOString(),
      txCode: makeCode("RF"),
    };
    update(room.id, {
      status: "rejected",
      hidden: false,
      rejectedAt: now,
      rejectionReason: reason,
      refund,
    });
    setListingPayments(
      listingPayments.map((p) =>
        p.roomId === room.id && p.type === "new-listing"
          ? {
              ...p,
              refundStatus: "processing",
              refundTxCode: refund.txCode,
              refundEtaAt: refund.etaAt,
            }
          : p,
      ),
    );
    setRejectTarget(null);
    showToast(
      `Listing rejected. ${moneyExact(refund.amount)} refund scheduled within 24 hours.`,
    );
  }

  function markRefunded(room) {
    const now = new Date().toISOString();
    update(room.id, {
      refund: {
        ...room.refund,
        status: "refunded",
        completedAt: now,
      },
    });
    setListingPayments(
      listingPayments.map((p) =>
        p.roomId === room.id && p.refundStatus === "processing"
          ? { ...p, refundStatus: "refunded" }
          : p,
      ),
    );
    showToast("Simulated refund marked as completed (Demo).");
  }

  if (user?.role !== "admin") return null;
  return (
    <div className="container page">
      <div className="page-intro">
        <div>
          <span className="eyebrow">KEEPING OUR COMMUNITY THOUGHTFUL</span>
          <h1>
            Admin <em>studio.</em>
          </h1>
          <p>
            Review paid listings, start 30-day display timers on approval, and
            handle 24-hour refunds for rejected posts.
          </p>
        </div>
      </div>
      <div className="admin-stats admin-stats-4">
        <div>
          <span>Pending review</span>
          <strong>{tabCount("pending")}</strong>
        </div>
        <div>
          <span>Approved (Active)</span>
          <strong>{tabCount("published")}</strong>
        </div>
        <div>
          <span>Expired / Hidden</span>
          <strong>{tabCount("expired") + tabCount("hidden")}</strong>
        </div>
        <div>
          <span>Rejected (Refunds)</span>
          <strong>{tabCount("rejected")}</strong>
        </div>
      </div>
      <div className="tabs admin-tabs">
        {[
          ["pending", "Pending"],
          ["published", "Approved"],
          ["expired", "Expired"],
          ["hidden", "Hidden"],
          ["rejected", "Rejected"],
        ].map(([k, v]) => (
          <button
            className={tab === k ? "active" : ""}
            onClick={() => setTab(k)}
            key={k}
          >
            {v}
            <span>{tabCount(k)}</span>
          </button>
        ))}
      </div>
      <div className="admin-list">
        {filtered.length ? (
          filtered.map((r) => {
            const badge = listingStatusBadge(r);
            const left = daysRemaining(r.expiresAt);
            return (
              <div className="admin-card" key={r.id}>
                <img src={r.images?.[0]} alt={r.title} loading="lazy" />
                <div className="admin-card-info">
                  <span className="eyebrow">
                    {r.area} · {money(r.price)}/mo
                    {r.paymentTxCode ? ` · Paid 50k (${r.paymentTxCode})` : ""}
                  </span>
                  <h3>{r.title}</h3>
                  <p>{r.address}</p>
                  <div className="landlord-meta-row">
                    <span className={`status-pill status-${badge.key}`}>
                      {badge.label}
                    </span>
                    {r.status === "pending" && (
                      <small className="expiry-meta">
                        30-day timer starts upon approval
                      </small>
                    )}
                    {r.status === "published" &&
                      !r.hidden &&
                      !isRoomExpired(r) &&
                      r.expiresAt && (
                        <small className="expiry-meta">
                          {left}d left · expires {formatDate(r.expiresAt)}
                        </small>
                      )}
                    {r.status === "published" && isRoomExpired(r) && (
                      <small className="expiry-meta expiry-over">
                        Expired {formatDate(r.expiresAt)}
                      </small>
                    )}
                    {r.status === "rejected" && r.refund && (
                      <span
                        className={`status-pill ${r.refund.status === "refunded" ? "status-refunded" : "status-refunding"}`}
                      >
                        {r.refund.status === "refunded"
                          ? `Refunded (${r.refund.txCode})`
                          : `Refund 50k / 24h (${r.refund.txCode})`}
                      </span>
                    )}
                  </div>
                  {r.status === "rejected" && r.rejectionReason && (
                    <small className="admin-reject-reason">
                      Reason: {r.rejectionReason}
                    </small>
                  )}
                </div>
                <div className="admin-card-actions">
                  {r.status === "pending" && (
                    <>
                      <button
                        className="button button-outline"
                        onClick={() => setRejectTarget(r)}
                      >
                        Reject
                      </button>
                      <button
                        className="button button-primary"
                        onClick={() => approveRoom(r)}
                      >
                        <Check size={15} /> Approve (30 days)
                      </button>
                    </>
                  )}
                  {r.status === "published" && !r.hidden && (
                    <button
                      className="button button-outline"
                      onClick={() => update(r.id, { hidden: true })}
                    >
                      Hide listing
                    </button>
                  )}
                  {r.hidden && (
                    <button
                      className="button button-primary"
                      onClick={() => update(r.id, { hidden: false })}
                    >
                      Restore listing
                    </button>
                  )}
                  {r.status === "rejected" &&
                    r.refund?.status === "processing" && (
                      <button
                        className="button button-outline"
                        onClick={() => markRefunded(r)}
                      >
                        Mark refunded (Demo)
                      </button>
                    )}
                </div>
              </div>
            );
          })
        ) : (
          <Empty
            title="Nothing to review here"
            body="Room listings matching this status will show up here."
          />
        )}
      </div>
      {rejectTarget && (
        <RejectListingModal
          room={rejectTarget}
          close={() => setRejectTarget(null)}
          onConfirm={(reason) => rejectRoom(rejectTarget, reason)}
        />
      )}
      {toast && <Toast message={toast} />}
    </div>
  );
}
function PrivacyPolicyPage() {
  const commitments = [
    {
      icon: Lock,
      title: "Zero Data Selling",
      body: "We never sell, rent, lease, or trade your phone number, email, habits, or contact history to brokers, advertisers, or data aggregators.",
    },
    {
      icon: EyeOff,
      title: "Consent-Only Sharing",
      body: "Your contact info is only shared when you explicitly request a room viewing or accept a roommate connection — never exposed to spam lists.",
    },
    {
      icon: CreditCard,
      title: "Transparent Revenue Model",
      body: "Platform sustainability comes from clear landlord listing & renewal fees (50,000 VND / 30 days), not from selling user data.",
    },
    {
      icon: ShieldCheck,
      title: "Full Control on Demo Device",
      body: "All demo inputs stay locally in your browser (localStorage). You can clear all data anytime via Reset demo data in the footer.",
    },
  ];
  const guarantees = [
    "Never sell or share phone numbers, emails, or roommate profiles with third-party marketers or external brokers.",
    "Never run hidden third-party ad trackers or behavioral data resale.",
    "Never use viewing requests or chat messages for commercial data trading.",
    "Always allow users to withdraw, hide listings, or wipe local demo data with one click.",
  ];
  return (
    <div className="container page privacy-page">
      <Link className="back-link" to="/">
        <ArrowLeft size={16} /> Back home
      </Link>
      <div className="form-page-head">
        <span className="eyebrow">DATA PRIVACY COMMITMENT</span>
        <h1>
          We never sell your <em>data.</em>
        </h1>
        <p>
          Your contact details and lifestyle preferences are strictly used to
          help you find a room or roommate — never sold, rented, or traded to
          third parties.
        </p>
      </div>
      <div className="privacy-pledge-hero" role="note">
        <span className="privacy-pledge-icon">
          <Lock size={24} aria-hidden="true" />
        </span>
        <div>
          <strong>Strict No-Data-Selling Policy</strong>
          <p>
            TimTro is funded by transparent landlord listing fees (50,000 VND /
            30 days) — never by monetizing or selling user profiles, phone
            numbers, or messages.
          </p>
        </div>
      </div>
      <div className="privacy-grid">
        {commitments.map(({ icon: Icon, title, body }) => (
          <div className="privacy-card" key={title}>
            <span className="privacy-card-icon">
              <Icon size={20} aria-hidden="true" />
            </span>
            <h2>{title}</h2>
            <p>{body}</p>
          </div>
        ))}
      </div>
      <section className="privacy-list-card">
        <span className="eyebrow">WHAT WE NEVER DO & YOUR RIGHTS</span>
        <h2>Our promise to every tenant and landlord</h2>
        <ul className="privacy-checklist">
          {guarantees.map((item) => (
            <li key={item}>
              <span className="privacy-check">
                <Check size={14} aria-hidden="true" />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="privacy-actions">
        <Link to="/rooms" className="button button-primary">
          Explore rooms <ArrowRight size={16} />
        </Link>
        <Link to="/roommates" className="button button-outline">
          Find a roommate
        </Link>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="container page">
      <Empty
        title="We couldn't find that page"
        body="Let's get you back to a place that feels right."
        action={() => window.location.assign("/")}
        button="Back to TimTro"
      />
    </div>
  );
}
function App() {
  return (
    <DataProvider>
      <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/rooms/new" element={<NewRoom />} />
          <Route path="/rooms/:id" element={<RoomDetail />} />
          <Route path="/roommates" element={<RoommatesPage />} />
          <Route path="/roommates/new" element={<NewProfile />} />
          <Route path="/roommates/:id" element={<ProfileDetail />} />
          <Route path="/connections" element={<ConnectionsPage />} />
          <Route path="/chat/:id" element={<ChatPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/landlord" element={<LandlordPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Shell>
    </DataProvider>
  );
}

export default App;
