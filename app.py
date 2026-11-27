"""
WanderAI – Smart AI Trip Planner
Streamlit deployment entry-point.

All Gemini API calls that were previously handled by the Express.js backend
(routes/trip.js, routes/chat.js, services/geminiService.js) are reproduced
here in Python so the app works as a pure Streamlit app with no Node.js server.

Configure your GEMINI_API_KEY in:
  • Streamlit Cloud  → App Settings → Secrets  (key = GEMINI_API_KEY)
  • Local dev        → .streamlit/secrets.toml  (GEMINI_API_KEY = "...")
  • Fallback         → environment variable GEMINI_API_KEY
"""

import os
import json
import math
import streamlit as st

# ── Gemini client (optional – graceful fallback if key missing) ──────────────
try:
    from google import genai as _genai_module
    _GENAI_AVAILABLE = True
except ImportError:
    _genai_module = None
    _GENAI_AVAILABLE = False

def _get_api_key() -> str:
    """Return Gemini API key from st.secrets or environment."""
    try:
        return st.secrets["GEMINI_API_KEY"]
    except Exception:
        return os.environ.get("GEMINI_API_KEY", "")

def _gemini_client():
    key = _get_api_key()
    if not key or not _GENAI_AVAILABLE:
        return None
    return _genai_module.Client(api_key=key)

# ── Destination data (mirrors routes/trip.js FEATURED_DESTINATIONS) ──────────
DESTINATIONS = [
    {
        "id": "ladakh", "name": "Ladakh", "region": "India", "country": "India",
        "tag": "Mountain Passes & Monasteries",
        "description": "Land of high passes, azure Pangong Tso, Buddhist gompas, and dramatic stark Himalayan valleys.",
        "bestFor": "Adventure & Photography", "idealDays": 6,
        "budgetEstimate": "₹35,000 - ₹55,000", "bestSeason": "May to September",
        "thumbnail": "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=600&q=80",
        "topAttractions": ["Pangong Lake", "Nubra Valley", "Thiksey Monastery", "Khardung La Pass"],
    },
    {
        "id": "kashmir", "name": "Jammu & Kashmir", "region": "India", "country": "India",
        "tag": "Paradise on Earth",
        "description": "Tranquil Shikara rides on Dal Lake, blooming saffron fields, Mughal gardens, and snow-kissed Gulmarg.",
        "bestFor": "Romantic & Relaxation", "idealDays": 5,
        "budgetEstimate": "₹28,000 - ₹45,000", "bestSeason": "April to October",
        "thumbnail": "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80",
        "topAttractions": ["Dal Lake Shikara", "Gulmarg Gondola", "Betaab Valley", "Shalimar Bagh"],
    },
    {
        "id": "paris", "name": "Paris", "region": "Europe", "country": "France",
        "tag": "City of Light & Art",
        "description": "Iconic Eiffel Tower, Louvre treasures, cobblestone Montmartre, and golden Seine bridges.",
        "bestFor": "Culture, Romance & Food", "idealDays": 5,
        "budgetEstimate": "€900 - €1,600", "bestSeason": "May to September",
        "thumbnail": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
        "topAttractions": ["Eiffel Tower", "Louvre Museum", "Montmartre", "Seine River Cruise"],
    },
    {
        "id": "london", "name": "London", "region": "Europe", "country": "United Kingdom",
        "tag": "Royalty & Historic Charms",
        "description": "Big Ben, Westminster Abbey, Tower Bridge, West End theatres, and royal parks.",
        "bestFor": "History, Family & Culture", "idealDays": 5,
        "budgetEstimate": "£850 - £1,500", "bestSeason": "June to September",
        "thumbnail": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=80",
        "topAttractions": ["Big Ben & Westminster", "Tower Bridge", "British Museum", "Borough Market"],
    },
    {
        "id": "switzerland", "name": "Switzerland", "region": "Europe", "country": "Switzerland",
        "tag": "Alpine Majesty & Lakes",
        "description": "Emerald alpine lakes, Glacier Express, soaring Matterhorn, and pristine chalet villages.",
        "bestFor": "Nature, Luxury & Scenic Railways", "idealDays": 7,
        "budgetEstimate": "CHF 1,400 - CHF 2,500", "bestSeason": "June to October",
        "thumbnail": "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=600&q=80",
        "topAttractions": ["Matterhorn Zermatt", "Jungfraujoch", "Lake Geneva", "Interlaken"],
    },
    {
        "id": "manali", "name": "Manali", "region": "India", "country": "India",
        "tag": "Pine Forests & Adventure",
        "description": "Towering cedar pine forests, Beas river, Solang valley adventures, and snow-filled Rohtang Pass.",
        "bestFor": "Backpacking, Adventure & Youth", "idealDays": 4,
        "budgetEstimate": "₹18,000 - ₹30,000", "bestSeason": "October to June",
        "thumbnail": "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=80",
        "topAttractions": ["Solang Valley", "Rohtang Pass", "Old Manali Cafes", "Hadimba Temple"],
    },
    {
        "id": "goa", "name": "Goa", "region": "India", "country": "India",
        "tag": "Sun, Sand & Portuguese Soul",
        "description": "Golden beaches, Portuguese churches, fresh seafood shacks, and vibrant coastal nightlife.",
        "bestFor": "Beach, Relaxation & Nightlife", "idealDays": 4,
        "budgetEstimate": "₹20,000 - ₹38,000", "bestSeason": "November to March",
        "thumbnail": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80",
        "topAttractions": ["Palolem & Anjuna Beach", "Fontainhas Latin Quarter", "Dudhsagar Falls", "Chapora Fort"],
    },
    {
        "id": "dubai", "name": "Dubai", "region": "Middle East", "country": "UAE",
        "tag": "Futuristic Luxury & Deserts",
        "description": "Burj Khalifa, desert dune safaris, luxury malls, and illuminated Marina cruises.",
        "bestFor": "Luxury, Architecture & Family", "idealDays": 5,
        "budgetEstimate": "AED 3,200 - AED 6,000", "bestSeason": "November to April",
        "thumbnail": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
        "topAttractions": ["Burj Khalifa", "Dubai Marina", "Desert Safari", "Museum of the Future"],
    },
]

# ── Gemini helpers ────────────────────────────────────────────────────────────

def _fallback_trip(params: dict) -> dict:
    """Pure-Python fallback when Gemini API key is unavailable."""
    dest = params.get("destination", "Ladakh").strip()
    duration = int(params.get("duration", 5))
    travelers = int(params.get("travelers", 2))
    budget = float(params.get("budget", 45000))
    currency = params.get("currency", "INR")
    style = params.get("travelStyle", "Adventure")

    acc = round(budget * 0.38)
    transport = round(budget * 0.22)
    food = round(budget * 0.20)
    activities = round(budget * 0.12)
    shopping = round(budget * 0.05)
    misc = round(budget * 0.03)

    days = []
    for i in range(1, duration + 1):
        days.append({
            "day": i,
            "title": (f"Arrival & First Exploration of {dest}" if i == 1
                      else f"Grand Finale in {dest}" if i == duration
                      else f"Sightseeing & Local Culture in {dest} – Day {i}"),
            "theme": "Acclimatization" if i == 1 else "Farewell" if i == duration else "Deep Discovery",
            "morning": {"place": f"Historic District of {dest}", "activity": "Explore scenic highlights and photograph iconic landmarks.", "tips": "Visit at 8:30 AM to beat the rush."},
            "afternoon": {"place": f"Cultural Quarter of {dest}", "activity": "Local crafts, viewpoints, and valley vistas.", "tips": "Carry water and comfortable shoes."},
            "evening": {"place": "Night Bazaar & Sunset Point", "activity": f"Twilight over {dest} and an authentic culinary journey.", "tips": "Try warm local tea and regional snacks."},
            "food": {"lunchSuggestion": f"Traditional {dest} platter at a local tavern", "dinnerSuggestion": "Cozy regional dining with ambient music", "specialty": f"Authentic {dest} signature dish"},
            "transportation": params.get("transportation", "Pre-arranged local cab"),
            "estimatedDailyCost": round((budget / duration) * 0.95),
        })

    return {
        "destination": dest, "duration": duration, "travelers": travelers,
        "travelDate": params.get("travelDate", "Upcoming"),
        "budgetTotal": budget, "currency": currency, "travelStyle": style,
        "overview": {
            "tagline": f"Unforgettable {style} Journey through {dest}",
            "summary": f"An intricately planned {duration}-day journey for {travelers} traveller(s), experiencing the finest vistas, local flavours, and cultural soul of {dest} within your {budget} {currency} budget.",
            "highlightsText": "Handpicked attractions, culinary hotspots, seamless transfers, and insider packing tips.",
            "bestTimeToVisit": "Spring and Autumn offer the most pleasant weather.",
        },
        "budgetBreakdown": {
            "accommodation": acc, "transportation": transport, "food": food,
            "activities": activities, "shopping": shopping, "miscellaneous": misc,
            "totalEstimated": budget, "currency": currency,
            "disclaimer": "AI-generated estimate. Confirm real-time prices before booking.",
        },
        "days": days,
        "destinationHighlights": {
            "topAttractions": [
                {"name": f"{dest} Historic Core", "description": "Iconic architectural marvel.", "tag": "Must Visit"},
                {"name": f"{dest} Panoramic Summit", "description": "Breathtaking 360° viewpoint.", "tag": "Scenic"},
                {"name": "Heritage Bazaar & Craft Row", "description": "Centuries-old market.", "tag": "Cultural"},
            ],
        },
        "hotelSuggestions": {
            "budgetStay": {"name": f"{dest} Travellers Haven", "estimatedPrice": f"{round(acc/duration*0.5)} {currency}/night", "description": "Clean, WiFi included.", "location": "Old Town"},
            "comfortStay": {"name": f"{dest} Boutique Heritage Hotel", "estimatedPrice": f"{round(acc/duration)} {currency}/night", "description": "Modern amenities and rooftop dining.", "location": "City Centre"},
            "luxuryStay": {"name": f"The Grand {dest} Resort & Spa", "estimatedPrice": f"{round(acc/duration*1.8)} {currency}/night", "description": "Five-star hospitality and infinity pool.", "location": "Exclusive Estate Zone"},
        },
        "packingList": {
            "clothes": ["Layered clothing", "Comfortable walking sneakers", "Windproof jacket"],
            "documents": ["Government ID / Passport", "Hotel booking vouchers", "Emergency contacts"],
            "electronics": ["Power bank", "Travel adapter", "Camera", "Headphones"],
            "medicines": ["Personal prescriptions", "Motion sickness tablets", "First-aid kit"],
        },
        "travelTips": {
            "weatherAdvice": "Pleasant daytime with cool breezes in the evenings.",
            "temperatureRange": "14°C – 26°C",
            "localCustoms": ["Dress respectfully at religious sites.", "Ask before photographing locals."],
            "safetyTips": ["Drink filtered or bottled water.", "Keep emergency numbers saved."],
        },
    }


def generate_trip_plan(params: dict) -> dict:
    """Call Gemini to build a trip plan, or fall back to static generator."""
    client = _gemini_client()
    if not client:
        return _fallback_trip(params)

    duration = int(params.get("duration", 5))
    budget = float(params.get("budget", 45000))
    travelers = int(params.get("travelers", 2))
    currency = params.get("currency", "INR")

    system_instruction = (
        f"You are WanderAI, an elite AI travel architect. "
        f"Craft deeply personalized, realistic travel itineraries. "
        f"Output strictly valid JSON — no markdown, no backticks. "
        f"Currency: {currency}. The itinerary must have exactly {duration} days."
    )
    prompt = (
        f"Generate a comprehensive {duration}-day travel plan for {params.get('destination')}.\n"
        f"Parameters:\n"
        f"- Starting Location: {params.get('startingLocation', 'Not specified')}\n"
        f"- Travelers: {travelers}\n"
        f"- Duration: {duration} days\n"
        f"- Travel Date: {params.get('travelDate', 'Upcoming')}\n"
        f"- Budget: {budget} {currency}\n"
        f"- Travel Styles: {params.get('travelStyle', 'Adventure')}\n"
        f"- Accommodation: {params.get('accommodationPreference', 'Hotel')}\n"
        f"- Food: {params.get('foodPreference', 'No Preference')}\n"
        f"- Transport: {params.get('transportation', 'Mixed')}\n"
        f"- Notes: {params.get('additionalPreferences', 'None')}\n\n"
        f"Return a single JSON object with keys: destination, duration, travelers, travelDate, "
        f"budgetTotal, currency, travelStyle, overview, budgetBreakdown, days, "
        f"destinationHighlights, hotelSuggestions, foodRecommendations, "
        f"transportationPlan, packingList, travelTips."
    )

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt,
            config=_genai_module.types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                temperature=0.7,
            ),
        )
        text = response.text.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        return json.loads(text)
    except Exception as e:
        st.warning(f"Gemini API error ({e}). Using built-in fallback.")
        return _fallback_trip(params)


def chat_with_assistant(message: str, history: list, trip_context: dict | None) -> str:
    """Call Gemini for chat reply, or use keyword fallback."""
    client = _gemini_client()
    if not client:
        return _fallback_chat(message, trip_context)

    dest = trip_context.get("destination", "") if trip_context else ""
    system_instruction = (
        "You are WanderAI, an enthusiastic AI Travel Assistant. "
        "Provide concise, actionable travel advice with bullet points and tasteful emojis. "
        + (f"Current trip context: {dest}, {trip_context.get('duration', 'several')} days." if trip_context else "")
    )

    # Embed last 6 history turns into the prompt for context
    history_parts = []
    for msg in history[-6:]:
        role = "Assistant" if msg["role"] == "assistant" else "User"
        history_parts.append(f"{role}: {msg['content']}")
    history_text = "\n".join(history_parts)
    full_prompt = (history_text + f"\nUser: {message}") if history_text else message

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=full_prompt,
            config=_genai_module.types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=0.8,
            ),
        )
        return response.text or "WanderAI is ready to help you plan your next journey!"
    except Exception as e:
        return _fallback_chat(message, trip_context)


def _fallback_chat(message: str, trip_context: dict | None) -> str:
    q = message.lower()
    dest = trip_context.get("destination", "your destination") if trip_context else "your destination"
    if any(w in q for w in ("pack", "bring")):
        return f"🎒 **Packing Essentials for {dest}:**\n- Comfortable walking shoes\n- Power bank & adapter\n- Weather gear\n- Essential medications\n- Travel document copies"
    if any(w in q for w in ("kashmir", "ladakh")):
        return "🏔️ **High Altitude Tips:**\n- Day 1 is for rest & acclimatization\n- Drink plenty of water\n- Keep warm layers handy after sunset"
    if any(w in q for w in ("paris", "romantic")):
        return "✨ **Romantic Day in Paris:**\n- Morning stroll through Montmartre\n- Picnic in Jardin du Luxembourg\n- Sunset Seine cruise followed by dinner in Saint-Germain"
    if any(w in q for w in ("budget", "cost", "save")):
        return "💡 **Budget Hacks:**\n- Use multi-day transit passes\n- Lunch at neighbourhood bistros\n- Book landmark tickets online in advance"
    return f"🌍 **WanderAI Travel Advisor:**\nThat sounds wonderful for {dest}! Keep 2 major sights per day for flexibility. Ask me for dining or transit tips!"


# ── Page config ───────────────────────────────────────────────────────────────
st.set_page_config(
    page_title="WanderAI – Smart AI Trip Planner",
    page_icon="✈️",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# ── Custom CSS ────────────────────────────────────────────────────────────────
st.markdown("""
<style>
/* Global */
[data-testid="stAppViewContainer"] { background: #0f172a; color: #e2e8f0; }
[data-testid="stSidebar"] { background: #1e293b; }
h1,h2,h3,h4 { color: #f1f5f9; }
/* Hero banner */
.hero-banner {
    background: linear-gradient(135deg, #1e3a5f 0%, #0f172a 50%, #1a1a2e 100%);
    padding: 3rem 2rem; border-radius: 16px; text-align: center;
    border: 1px solid #334155; margin-bottom: 2rem;
}
.hero-banner h1 { font-size: 2.8rem; font-weight: 800; color: #38bdf8; margin: 0 0 0.5rem; }
.hero-banner p { color: #94a3b8; font-size: 1.1rem; margin: 0; }
/* Section headers */
.section-tag {
    background: #1e3a5f; color: #38bdf8; font-size: 0.75rem;
    font-weight: 700; letter-spacing: 2px; padding: 4px 12px;
    border-radius: 20px; display: inline-block; margin-bottom: 8px;
}
/* Destination cards */
.dest-card {
    background: #1e293b; border-radius: 12px; padding: 0;
    border: 1px solid #334155; overflow: hidden; transition: transform 0.2s;
}
.dest-card img { width: 100%; height: 160px; object-fit: cover; }
.dest-card-body { padding: 1rem; }
.dest-card-title { font-weight: 700; font-size: 1rem; color: #f1f5f9; margin: 0 0 4px; }
.dest-card-tag { color: #38bdf8; font-size: 0.8rem; }
/* Trip result */
.trip-day-card {
    background: #1e293b; border-left: 4px solid #38bdf8;
    border-radius: 8px; padding: 1rem 1.2rem; margin-bottom: 1rem;
}
.trip-day-title { font-weight: 700; color: #38bdf8; font-size: 1.05rem; margin-bottom: 0.5rem; }
/* Chat */
.chat-bubble-user {
    background: #1e3a5f; border-radius: 12px 12px 4px 12px;
    padding: 0.6rem 1rem; margin: 0.4rem 0; max-width: 80%; margin-left: auto;
    color: #e2e8f0; font-size: 0.95rem;
}
.chat-bubble-ai {
    background: #1e293b; border-radius: 12px 12px 12px 4px;
    padding: 0.6rem 1rem; margin: 0.4rem 0; max-width: 80%;
    color: #e2e8f0; font-size: 0.95rem; border: 1px solid #334155;
}
/* Budget bar */
.budget-bar-wrap { margin-bottom: 0.6rem; }
.budget-bar-label { display: flex; justify-content: space-between; font-size: 0.85rem; color: #94a3b8; }
.budget-bar { height: 8px; background: #334155; border-radius: 4px; overflow: hidden; }
.budget-bar-fill { height: 100%; background: linear-gradient(90deg, #38bdf8, #818cf8); border-radius: 4px; }
/* Stars */
.stars { color: #fbbf24; font-size: 1.2rem; }
/* Stbutton primary override */
div.stButton > button {
    background: linear-gradient(135deg, #0ea5e9, #6366f1);
    color: white; border: none; border-radius: 8px;
    font-weight: 600; padding: 0.5rem 1.5rem;
}
div.stButton > button:hover { opacity: 0.9; }
</style>
""", unsafe_allow_html=True)

# ── Session state initialisation ──────────────────────────────────────────────
if "current_trip" not in st.session_state:
    st.session_state.current_trip = None
if "saved_trips" not in st.session_state:
    st.session_state.saved_trips = []
if "chat_history" not in st.session_state:
    st.session_state.chat_history = []
if "feedback_list" not in st.session_state:
    st.session_state.feedback_list = []
if "active_page" not in st.session_state:
    st.session_state.active_page = "🏠 Home"

# ── Navigation ────────────────────────────────────────────────────────────────
st.markdown("""
<div class="hero-banner">
  <h1>✈️ WanderAI</h1>
  <p>Smart AI Trip Planner · Powered by Google Gemini · Plan Your Dream Journey in Seconds</p>
</div>
""", unsafe_allow_html=True)

pages = ["🏠 Home", "✨ Plan My Trip", "🌍 Destinations", "💾 My Saved Trips", "💬 AI Assistant", "⭐ Feedback"]
page = st.radio("Navigate", pages, horizontal=True, label_visibility="collapsed",
                index=pages.index(st.session_state.active_page))
st.session_state.active_page = page
st.divider()

# ════════════════════════════════════════════════════════════════════════════
# PAGE: HOME
# ════════════════════════════════════════════════════════════════════════════
if page == "🏠 Home":
    col1, col2, col3 = st.columns(3)
    with col1:
        st.metric("Trips Planned", "10K+")
    with col2:
        st.metric("Destinations", "50+")
    with col3:
        st.metric("AI Assistant", "24 / 7")

    st.markdown("---")
    st.markdown('<span class="section-tag">FEATURED DESTINATIONS</span>', unsafe_allow_html=True)
    st.subheader("Popular Getaways")

    cols = st.columns(4)
    for i, dest in enumerate(DESTINATIONS[:8]):
        with cols[i % 4]:
            st.image(dest["thumbnail"], use_container_width=True)
            st.markdown(f"**{dest['name']}**")
            st.caption(f"{dest['tag']} · {dest['idealDays']} days")
            st.caption(f"Budget: {dest['budgetEstimate']}")
            if st.button(f"Plan {dest['name']}", key=f"home_plan_{dest['id']}"):
                st.session_state.active_page = "✨ Plan My Trip"
                st.session_state["prefill_dest"] = dest["name"]
                st.session_state["prefill_days"] = dest["idealDays"]
                st.rerun()

    st.markdown("---")
    st.info("👆 Use the **Plan My Trip** tab above to generate a full AI-powered itinerary, budget breakdown, packing list, and more!", icon="✈️")


# ════════════════════════════════════════════════════════════════════════════
# PAGE: PLAN MY TRIP
# ════════════════════════════════════════════════════════════════════════════
elif page == "✨ Plan My Trip":
    st.markdown('<span class="section-tag">AI ITINERARY ARCHITECT</span>', unsafe_allow_html=True)
    st.subheader("Where Are You Going?")
    st.caption("Fill in your preferences and let Google Gemini AI craft your perfect itinerary.")

    api_key = _get_api_key()
    if not api_key:
        st.warning("⚠️ No Gemini API key detected. The app will use a built-in fallback generator. "
                   "Add your key to `.streamlit/secrets.toml` as `GEMINI_API_KEY = \"your-key\"` for AI-powered results.", icon="🔑")

    prefill_dest = st.session_state.pop("prefill_dest", "")
    prefill_days = st.session_state.pop("prefill_days", 5)

    with st.form("trip_planner_form"):
        col1, col2 = st.columns(2)
        with col1:
            destination = st.text_input("📍 Destination *", value=prefill_dest,
                                        placeholder="e.g. Ladakh, Paris, Goa, Dubai…")
            starting_loc = st.text_input("🛫 Starting Location", placeholder="e.g. Mumbai, New Delhi…")
            travel_date = st.date_input("📅 Approximate Travel Date", value=None)
        with col2:
            travelers = st.selectbox("👥 Number of Travelers",
                                     options=[1, 2, 4, 6, 8],
                                     format_func=lambda x: {1:"Solo (1)",2:"Couple (2)",4:"Family (4)",6:"Friends (6)",8:"Group (8+)"}.get(x,str(x)),
                                     index=1)
            duration = st.slider("⏱️ Trip Duration (days)", min_value=1, max_value=30, value=int(prefill_days))
            col_curr, col_budget = st.columns([1, 2])
            with col_curr:
                currency = st.selectbox("💱", ["INR", "USD", "EUR", "GBP"], label_visibility="collapsed")
            with col_budget:
                budget = st.number_input("💰 Total Budget *", min_value=1000.0, value=45000.0, step=500.0)

        st.markdown("**🎨 Travel Styles** *(select all that apply)*")
        style_options = ["Adventure","Luxury","Budget","Relaxation","Family","Romantic","Cultural","Nature","Photography","Backpacking"]
        style_cols = st.columns(5)
        selected_styles = []
        for idx, s in enumerate(style_options):
            with style_cols[idx % 5]:
                if st.checkbox(s, value=(s == "Adventure"), key=f"style_{s}"):
                    selected_styles.append(s)

        col3, col4, col5 = st.columns(3)
        with col3:
            accommodation = st.selectbox("🏨 Accommodation",
                ["Hotel","Budget Hotel","Luxury Hotel","Hostel","Resort","Homestay"])
        with col4:
            food = st.selectbox("🍽️ Food Preference",
                ["No Preference","Vegetarian","Non-Vegetarian","Vegan"])
        with col5:
            transport = st.selectbox("🚗 Local Transport",
                ["Mixed","Public Transport","Taxi","Rental Car"])

        notes = st.text_area("📝 Additional Preferences", placeholder="Elderly parents, sunset viewpoints, street food, avoid treks…", height=80)

        submitted = st.form_submit_button("✨ Generate My Trip", use_container_width=True)

    if submitted:
        if not destination.strip():
            st.error("Please enter a destination.")
        else:
            travel_styles_str = ", ".join(selected_styles) if selected_styles else "Adventure"
            params = {
                "destination": destination.strip(),
                "startingLocation": starting_loc.strip(),
                "travelers": travelers,
                "duration": duration,
                "travelDate": str(travel_date) if travel_date else "",
                "budget": budget,
                "currency": currency,
                "travelStyle": travel_styles_str,
                "accommodationPreference": accommodation,
                "foodPreference": food,
                "transportation": transport,
                "additionalPreferences": notes.strip(),
            }
            with st.spinner(f"✈️ Planning your {duration}-day {destination} adventure with AI…"):
                trip = generate_trip_plan(params)
            st.session_state.current_trip = trip
            st.success("🎉 Your itinerary is ready! Scroll down to explore.")

    # ── Display trip results ──────────────────────────────────────────────
    trip = st.session_state.current_trip
    if trip:
        st.markdown("---")
        overview = trip.get("overview", {})
        st.markdown(f"## 🗺️ {trip.get('destination', '')} — {trip.get('duration', '')} Days")
        st.caption(overview.get("tagline", ""))
        st.write(overview.get("summary", ""))

        col_save, col_space = st.columns([1, 5])
        with col_save:
            if st.button("💾 Save This Trip"):
                already = any(
                    t.get("destination") == trip.get("destination") and t.get("travelDate") == trip.get("travelDate")
                    for t in st.session_state.saved_trips
                )
                if not already:
                    st.session_state.saved_trips.append(trip)
                    st.success("Trip saved!")
                else:
                    st.info("This trip is already saved.")

        tab_names = ["📅 Day-by-Day", "💰 Budget", "🌟 Highlights", "🏨 Hotels", "🎒 Packing", "💡 Tips"]
        tabs = st.tabs(tab_names)

        # Tab: Day-by-Day
        with tabs[0]:
            days = trip.get("days", [])
            if days:
                for day in days:
                    with st.expander(f"Day {day.get('day','')} — {day.get('title','')}", expanded=(day.get('day',0)==1)):
                        c1, c2, c3 = st.columns(3)
                        with c1:
                            st.markdown("**🌅 Morning**")
                            m = day.get("morning", {})
                            st.write(f"📍 {m.get('place','')}")
                            st.write(m.get("activity",""))
                            st.caption(f"💡 {m.get('tips','')}")
                        with c2:
                            st.markdown("**☀️ Afternoon**")
                            a = day.get("afternoon", {})
                            st.write(f"📍 {a.get('place','')}")
                            st.write(a.get("activity",""))
                            st.caption(f"💡 {a.get('tips','')}")
                        with c3:
                            st.markdown("**🌙 Evening**")
                            e = day.get("evening", {})
                            st.write(f"📍 {e.get('place','')}")
                            st.write(e.get("activity",""))
                            st.caption(f"💡 {e.get('tips','')}")
                        food_info = day.get("food", {})
                        if food_info:
                            st.markdown(f"🍽️ **Lunch:** {food_info.get('lunchSuggestion','')} &nbsp;|&nbsp; 🍴 **Dinner:** {food_info.get('dinnerSuggestion','')}")
                        cost = day.get("estimatedDailyCost")
                        if cost:
                            st.caption(f"💸 Estimated daily cost: {cost} {trip.get('currency','')}")
            else:
                st.info("No day-by-day plan was returned. Try regenerating.")

        # Tab: Budget
        with tabs[1]:
            bd = trip.get("budgetBreakdown", {})
            if bd:
                total = bd.get("totalEstimated", 1) or 1
                curr = bd.get("currency", trip.get("currency", ""))
                budget_items = {
                    "🏨 Accommodation": bd.get("accommodation", 0),
                    "🚗 Transportation": bd.get("transportation", 0),
                    "🍽️ Food": bd.get("food", 0),
                    "🎟️ Activities": bd.get("activities", 0),
                    "🛍️ Shopping": bd.get("shopping", 0),
                    "🔧 Miscellaneous": bd.get("miscellaneous", 0),
                }
                for label, amount in budget_items.items():
                    pct = min(100, round((amount / total) * 100)) if total else 0
                    st.markdown(
                        f'<div class="budget-bar-wrap">'
                        f'<div class="budget-bar-label"><span>{label}</span><span>{amount:,.0f} {curr} ({pct}%)</span></div>'
                        f'<div class="budget-bar"><div class="budget-bar-fill" style="width:{pct}%"></div></div>'
                        f'</div>',
                        unsafe_allow_html=True,
                    )
                st.markdown(f"**Total Estimated: {total:,.0f} {curr}**")
                if bd.get("disclaimer"):
                    st.caption(bd["disclaimer"])

        # Tab: Highlights
        with tabs[2]:
            dh = trip.get("destinationHighlights", {})
            attractions = dh.get("topAttractions", [])
            if attractions:
                st.markdown("**🌟 Top Attractions**")
                for a in attractions:
                    st.markdown(f"- **{a.get('name','')}** — {a.get('description','')} `{a.get('tag','')}`")
            hidden = dh.get("hiddenGems", [])
            if hidden:
                st.markdown("**💎 Hidden Gems**")
                for h in hidden:
                    st.markdown(f"- **{h.get('name','')}** — {h.get('description','')}")
            best = dh.get("bestExperiences", [])
            if best:
                st.markdown("**🎯 Best Experiences**")
                for b in best:
                    st.markdown(f"- **{b.get('title','')}**: {b.get('description','')}")

        # Tab: Hotels
        with tabs[3]:
            hs = trip.get("hotelSuggestions", {})
            tiers = [
                ("🛏️ Budget Stay", hs.get("budgetStay", {})),
                ("🏨 Comfort Stay", hs.get("comfortStay", {})),
                ("💎 Luxury Stay", hs.get("luxuryStay", {})),
            ]
            for tier_name, hotel in tiers:
                if hotel and hotel.get("name"):
                    with st.expander(f"{tier_name} — {hotel.get('name','')}"):
                        st.write(f"💰 **Price:** {hotel.get('estimatedPrice','')}")
                        st.write(f"📍 **Location:** {hotel.get('location','')}")
                        st.write(hotel.get("description",""))
            disc = hs.get("disclaimer","")
            if disc:
                st.caption(disc)

        # Tab: Packing
        with tabs[4]:
            pl = trip.get("packingList", {})
            if pl:
                pcol1, pcol2 = st.columns(2)
                sections = list(pl.items())
                for idx, (cat, items) in enumerate(sections):
                    target = pcol1 if idx % 2 == 0 else pcol2
                    with target:
                        icons = {"clothes":"👕","documents":"📄","electronics":"🔋","medicines":"💊","travelAccessories":"🎒","weatherSpecific":"🌦️"}
                        icon = icons.get(cat, "📦")
                        st.markdown(f"**{icon} {cat.replace('S',' S').replace('A',' A').title()}**")
                        if isinstance(items, list):
                            for item in items:
                                st.markdown(f"- {item}")

        # Tab: Tips
        with tabs[5]:
            tt = trip.get("travelTips", {})
            if tt:
                st.markdown(f"**🌡️ Weather:** {tt.get('weatherAdvice','')} ({tt.get('temperatureRange','')})")
                customs = tt.get("localCustoms", [])
                if customs:
                    st.markdown("**🕌 Local Customs**")
                    for c in customs:
                        st.markdown(f"- {c}")
                safety = tt.get("safetyTips", [])
                if safety:
                    st.markdown("**🛡️ Safety Tips**")
                    for s in safety:
                        st.markdown(f"- {s}")
                if tt.get("moneyAndTipping"):
                    st.markdown(f"**💳 Money & Tipping:** {tt['moneyAndTipping']}")
                if tt.get("connectivityAndSim"):
                    st.markdown(f"**📶 Connectivity:** {tt['connectivityAndSim']}")


# ════════════════════════════════════════════════════════════════════════════
# PAGE: DESTINATIONS
# ════════════════════════════════════════════════════════════════════════════
elif page == "🌍 Destinations":
    st.markdown('<span class="section-tag">POPULAR DESTINATIONS</span>', unsafe_allow_html=True)
    st.subheader("Explore Iconic Getaways")

    region_filter = st.radio("Filter by region", ["All", "India", "Europe", "Middle East"], horizontal=True)

    filtered = DESTINATIONS if region_filter == "All" else [d for d in DESTINATIONS if d["region"] == region_filter]

    cols = st.columns(4)
    for i, dest in enumerate(filtered):
        with cols[i % 4]:
            st.image(dest["thumbnail"], use_container_width=True)
            st.markdown(f"**{dest['name']}** — {dest['country']}")
            st.caption(dest["tag"])
            st.caption(f"Best for: {dest['bestFor']}")
            st.caption(f"Ideal: {dest['idealDays']} days · {dest['budgetEstimate']}")
            st.caption(f"Best season: {dest.get('bestSeason','')}")
            st.markdown("**Top attractions:**")
            for attr in dest.get("topAttractions", []):
                st.markdown(f"  - {attr}")
            if st.button(f"✨ Plan {dest['name']}", key=f"dest_plan_{dest['id']}"):
                st.session_state.active_page = "✨ Plan My Trip"
                st.session_state["prefill_dest"] = dest["name"]
                st.session_state["prefill_days"] = dest["idealDays"]
                st.rerun()
            st.markdown("---")


# ════════════════════════════════════════════════════════════════════════════
# PAGE: MY SAVED TRIPS
# ════════════════════════════════════════════════════════════════════════════
elif page == "💾 My Saved Trips":
    st.markdown('<span class="section-tag">SAVED TRIPS</span>', unsafe_allow_html=True)
    st.subheader("My Trip Library")

    trips = st.session_state.saved_trips
    if not trips:
        st.info("No saved trips yet. Generate and save a trip from the **Plan My Trip** tab.", icon="🗺️")
    else:
        search = st.text_input("🔍 Search saved trips", placeholder="Search by destination…")
        filtered_trips = [t for t in trips if search.lower() in t.get("destination","").lower()] if search else trips

        col_clear, _ = st.columns([1, 5])
        with col_clear:
            if st.button("🗑️ Clear All Trips"):
                st.session_state.saved_trips = []
                st.rerun()

        for idx, t in enumerate(filtered_trips):
            with st.expander(f"🗺️ {t.get('destination','')} — {t.get('duration','')} days · {t.get('travelStyle','')}"):
                ov = t.get("overview", {})
                st.write(ov.get("summary",""))
                bd = t.get("budgetBreakdown", {})
                if bd:
                    st.caption(f"💰 Budget: {bd.get('totalEstimated','')} {bd.get('currency','')}")
                col_del, _ = st.columns([1, 5])
                with col_del:
                    if st.button("Delete", key=f"del_trip_{idx}"):
                        actual_idx = trips.index(t)
                        st.session_state.saved_trips.pop(actual_idx)
                        st.rerun()


# ════════════════════════════════════════════════════════════════════════════
# PAGE: AI ASSISTANT
# ════════════════════════════════════════════════════════════════════════════
elif page == "💬 AI Assistant":
    st.markdown('<span class="section-tag">AI TRAVEL CONCIERGE</span>', unsafe_allow_html=True)
    st.subheader("WanderAI Chat Assistant")
    st.caption("Powered by Google Gemini · Ask anything about travel, packing, food, or budgets.")

    # Quick prompts
    quick_prompts = ["What should I visit in Kashmir?", "What to pack for Ladakh?", "Plan a romantic day in Paris.", "Best street food in Goa?"]
    qcols = st.columns(len(quick_prompts))
    for i, qp in enumerate(quick_prompts):
        with qcols[i]:
            if st.button(qp, key=f"qp_{i}"):
                st.session_state.chat_history.append({"role": "user", "content": qp})
                trip_ctx = st.session_state.current_trip
                reply = chat_with_assistant(qp, st.session_state.chat_history[:-1], trip_ctx)
                st.session_state.chat_history.append({"role": "assistant", "content": reply})

    # Chat history display
    for msg in st.session_state.chat_history:
        if msg["role"] == "user":
            st.markdown(f'<div class="chat-bubble-user">🧑 {msg["content"]}</div>', unsafe_allow_html=True)
        else:
            st.markdown(f'<div class="chat-bubble-ai">🤖 {msg["content"]}</div>', unsafe_allow_html=True)

    # Input
    with st.form("chat_form", clear_on_submit=True):
        user_input = st.text_input("Type your question…", label_visibility="collapsed",
                                    placeholder="Ask about packing, budget, local food, travel tips…")
        send = st.form_submit_button("Send ➤")

    if send and user_input.strip():
        st.session_state.chat_history.append({"role": "user", "content": user_input.strip()})
        trip_ctx = st.session_state.current_trip
        with st.spinner("WanderAI is thinking…"):
            reply = chat_with_assistant(user_input.strip(), st.session_state.chat_history[:-1], trip_ctx)
        st.session_state.chat_history.append({"role": "assistant", "content": reply})
        st.rerun()

    if st.button("🗑️ Clear Chat", key="clear_chat"):
        st.session_state.chat_history = []
        st.rerun()


# ════════════════════════════════════════════════════════════════════════════
# PAGE: FEEDBACK
# ════════════════════════════════════════════════════════════════════════════
elif page == "⭐ Feedback":
    st.markdown('<span class="section-tag">TRAVELER VOICES</span>', unsafe_allow_html=True)
    st.subheader("How Was Your WanderAI Experience?")

    # Summary
    reviews = st.session_state.feedback_list
    if reviews:
        avg = sum(r["rating"] for r in reviews) / len(reviews)
        stars_filled = round(avg)
        star_str = "★" * stars_filled + "☆" * (5 - stars_filled)
        col_m1, col_m2, col_m3 = st.columns(3)
        with col_m1:
            st.metric("Average Rating", f"{avg:.1f} / 5")
        with col_m2:
            st.markdown(f'<span class="stars">{star_str}</span>', unsafe_allow_html=True)
        with col_m3:
            st.metric("Total Reviews", len(reviews))
        st.divider()

    # Form
    with st.form("feedback_form"):
        fb_name = st.text_input("Your name (optional)", max_chars=40, placeholder="Travel lover")
        fb_rating = st.select_slider("Your rating ⭐", options=[1, 2, 3, 4, 5], value=5)
        rating_labels = {1:"😕 Poor",2:"😐 Fair",3:"🙂 Good",4:"😊 Great",5:"🤩 Excellent!"}
        st.caption(rating_labels.get(fb_rating, ""))
        fb_comment = st.text_area("Your feedback (optional)", max_chars=500,
                                   placeholder="What did you like? What could we improve?", height=100)
        fb_submit = st.form_submit_button("Submit Feedback →", use_container_width=True)

    if fb_submit:
        st.session_state.feedback_list.append({
            "name": fb_name.strip() or "Anonymous",
            "rating": fb_rating,
            "comment": fb_comment.strip(),
        })
        st.success("Thank you for your feedback! 🎉")
        st.balloons()

    # Reviews grid
    if reviews:
        st.divider()
        st.markdown("### Recent Feedback")
        rev_cols = st.columns(min(3, len(reviews)))
        for i, rev in enumerate(reversed(reviews[-9:])):
            with rev_cols[i % 3]:
                stars = "★" * rev["rating"] + "☆" * (5 - rev["rating"])
                st.markdown(
                    f'<div style="background:#1e293b;border-radius:10px;padding:1rem;border:1px solid #334155;margin-bottom:1rem;">'
                    f'<div class="stars">{stars}</div>'
                    f'<strong style="color:#f1f5f9">{rev["name"]}</strong><br/>'
                    f'<span style="color:#94a3b8;font-size:0.9rem">{rev["comment"] or "No comment provided."}</span>'
                    f'</div>',
                    unsafe_allow_html=True,
                )

# ── Footer ───────────────────────────────────────────────────────────────────
st.markdown("---")
st.markdown(
    '<p style="text-align:center;color:#475569;font-size:0.85rem;">'
    '© 2026 WanderAI · Smart AI Trip Planner · Built with Google Gemini &amp; Streamlit'
    '</p>',
    unsafe_allow_html=True,
)
