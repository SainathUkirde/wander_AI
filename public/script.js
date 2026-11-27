/**
 * WanderAI – Smart AI Trip Planner
 * Practical No. 08: Mini Project - AI-Enabled Full Stack Application
 * Frontend JavaScript: Vanilla ES6+, LocalStorage, REST API, Video System
 */

// ============================================================================
// State Management
// ============================================================================
const state = {
  currentDestIndex: 0,
  isVideoPlaying: true,
  videoSwitchTimer: null,
  activeVideoLayer: 1, // 1 or 2 for seamless crossfade
  currentTrip: null,
  savedTrips: [],
  selectedStyles: ['Adventure'],
  chatHistory: [],
  destinations: [],
  heroDestinations: [],
  activeFilter: 'all',
  theme: localStorage.getItem('wanderai_theme') || 'dark',
};

// 8 Preferred Destinations specification
const DEFAULT_DESTINATIONS = [
  {
    id: 'ladakh',
    name: 'Ladakh',
    region: 'India',
    country: 'India',
    tag: 'Mountain Passes & Monasteries',
    description: 'High-altitude desert with azure Pangong Tso, ancient Buddhist gompas, and scenic Khardung La pass.',
    bestFor: 'Adventure & Photography',
    idealDays: 6,
    budgetEstimate: '₹35,000 - ₹55,000',
    videoFileName: 'ladakh.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-flying-over-a-snowy-mountain-range-40348-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'kashmir',
    name: 'Jammu & Kashmir',
    region: 'India',
    country: 'India',
    tag: 'Paradise on Earth',
    description: 'Tranquil Shikara rides on Dal Lake, saffron meadows, Mughal gardens, and snow-kissed Gulmarg slopes.',
    bestFor: 'Romantic & Relaxation',
    idealDays: 5,
    budgetEstimate: '₹28,000 - ₹45,000',
    videoFileName: 'kashmir.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-a-mountain-lake-at-sunset-41484-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'paris',
    name: 'Paris',
    region: 'Europe',
    country: 'France',
    tag: 'City of Light & Art',
    description: 'Eiffel Tower panoramas, artistic treasures of the Louvre, cobblestone Montmartre, and Seine river cruises.',
    bestFor: 'Culture, Romance & Food',
    idealDays: 5,
    budgetEstimate: '€900 - €1,600',
    videoFileName: 'paris.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-the-eiffel-tower-in-paris-42999-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'london',
    name: 'London',
    region: 'Europe',
    country: 'United Kingdom',
    tag: 'Royalty & Historic Charms',
    description: 'Big Ben, Westminster Abbey, Tower Bridge, West End theatres, and royal parks.',
    bestFor: 'History, Family & Culture',
    idealDays: 5,
    budgetEstimate: '£850 - £1,500',
    videoFileName: 'london.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-big-ben-and-westminster-bridge-in-london-41846-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'switzerland',
    name: 'Switzerland',
    region: 'Europe',
    country: 'Switzerland',
    tag: 'Alpine Majesty & Lakes',
    description: 'Emerald alpine lakes, Glacier Express panoramic trains, Matterhorn peak, and quaint mountain chalets.',
    bestFor: 'Nature, Luxury & Scenic Railways',
    idealDays: 7,
    budgetEstimate: 'CHF 1,400 - CHF 2,500',
    videoFileName: 'switzerland.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-drone-view-of-a-snow-covered-mountain-40346-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'manali',
    name: 'Manali',
    region: 'India',
    country: 'India',
    tag: 'Pine Forests & Adventure',
    description: 'Cedar-scented forests, roaring Beas river, Solang valley paragliding, and snowy Rohtang Pass.',
    bestFor: 'Backpacking, Adventure & Youth',
    idealDays: 4,
    budgetEstimate: '₹18,000 - ₹30,000',
    videoFileName: 'manali.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-forest-covered-with-fog-and-trees-42525-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'goa',
    name: 'Goa',
    region: 'India',
    country: 'India',
    tag: 'Sun, Sand & Portuguese Soul',
    description: 'Palm-fringed golden beaches, colonial Portuguese architecture, fresh coastal seafood, and vibrant sunsets.',
    bestFor: 'Beach, Relaxation & Nightlife',
    idealDays: 4,
    budgetEstimate: '₹20,000 - ₹38,000',
    videoFileName: 'goa.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-waves-coming-to-the-beach-5016-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'dubai',
    name: 'Dubai',
    region: 'Middle East',
    country: 'United Arab Emirates',
    tag: 'Futuristic Luxury & Deserts',
    description: 'Burj Khalifa, golden desert safari dune bashing, luxury shopping, and illuminated Dubai Marina cruises.',
    bestFor: 'Luxury, Architecture & Family',
    idealDays: 5,
    budgetEstimate: 'AED 3,200 - AED 6,000',
    videoFileName: 'dubai.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-skyscrapers-in-a-city-42478-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80',
  }
];

// ============================================================================
// Initialization
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initVideoSlideshow();
  initDestinationExplorer();
  initPlannerForm();
  initSavedTrips();
  initAIChat();
  initFeedback();
  initModals();
  initNavigation();
});

// ============================================================================
// Theme Toggle (Dark / Light)
// ============================================================================
function initTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  updateThemeIcon();

  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', state.theme);
      localStorage.setItem('wanderai_theme', state.theme);
      updateThemeIcon();
      showToast(`Switched to ${state.theme === 'dark' ? 'Dark' : 'Light'} Mode`, 'info');
    });
  }
}

function updateThemeIcon() {
  const toggleBtn = document.getElementById('theme-toggle');
  if (!toggleBtn) return;
  toggleBtn.innerHTML = state.theme === 'dark'
    ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`
    : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
}

// ============================================================================
// Hero Destination Video System with Smooth Crossfade & Image Fallback
// ============================================================================
function initVideoSlideshow() {
  // Keep the complete destination library for trip planning and API fallback.
  state.destinations = DEFAULT_DESTINATIONS;
  // Keep Ladakh available for trip planning, but omit its video from the hero slideshow.
  state.heroDestinations = DEFAULT_DESTINATIONS.filter((dest) => dest.id !== 'ladakh');
  renderDestinationIndicators();
  switchDestination(0, true);

  // Play/pause controller
  const togglePlayBtn = document.getElementById('toggle-hero-video');
  if (togglePlayBtn) {
    togglePlayBtn.addEventListener('click', () => {
      state.isVideoPlaying = !state.isVideoPlaying;
      const activeVideo = document.getElementById(`hero-video-${state.activeVideoLayer}`);
      if (activeVideo) {
        if (state.isVideoPlaying) activeVideo.play().catch(() => {});
        else activeVideo.pause();
      }
      togglePlayBtn.innerHTML = state.isVideoPlaying ? '⏸️' : '▶️';
    });
  }
}

function renderDestinationIndicators() {
  const container = document.getElementById('dest-indicators-container');
  if (!container) return;

  container.innerHTML = state.heroDestinations.map((dest, idx) => `
    <div class="dest-dot ${idx === state.currentDestIndex ? 'active' : ''}" 
         title="${dest.name}" 
         onclick="switchDestination(${idx})"></div>
  `).join('');
}

function switchDestination(index, forceImmediate = false) {
  clearTimeout(state.videoSwitchTimer);
  state.currentDestIndex = (index + state.heroDestinations.length) % state.heroDestinations.length;
  const dest = state.heroDestinations[state.currentDestIndex];

  // Update current destination tag in Hero
  const destNameEl = document.getElementById('curr-dest-name');
  if (destNameEl) {
    destNameEl.innerHTML = `📍 ${dest.name}, ${dest.country}`;
  }

  // Update active dot indicator
  const dots = document.querySelectorAll('.dest-dot');
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === state.currentDestIndex);
  });

  // Crossfade Video / Image System
  // Layer 1 and Layer 2 alternate to provide seamless crossfades with zero flicker
  const nextLayer = state.activeVideoLayer === 1 ? 2 : 1;
  const currentVideo = document.getElementById(`hero-video-${state.activeVideoLayer}`);
  const currentImg = document.getElementById(`hero-img-${state.activeVideoLayer}`);
  const nextVideo = document.getElementById(`hero-video-${nextLayer}`);
  const nextImg = document.getElementById(`hero-img-${nextLayer}`);

  if (!nextVideo || !nextImg) return;

  // Set up fallback image first
  nextImg.src = dest.imageUrl;

  // Try local video file first, then streaming fallback video
  const localVideoPath = `/assets/videos/${dest.videoFileName}`;
  let videoSourceAttempt = localVideoPath;

  nextVideo.src = videoSourceAttempt;
  nextVideo.playbackRate = 1.25;
  nextVideo.load();

  const playPromise = nextVideo.play();
  if (playPromise !== undefined) {
    playPromise.then(() => {
      // Video loaded and playing successfully with accelerated scenic speed
      nextVideo.playbackRate = 1.25;
      nextVideo.classList.add('active');
      nextImg.classList.remove('active');
      fadeLayers(state.activeVideoLayer, nextLayer);
    }).catch(() => {
      // Local video failed, try fallback public video URL
      if (videoSourceAttempt !== dest.videoUrl) {
        videoSourceAttempt = dest.videoUrl;
        nextVideo.src = dest.videoUrl;
        nextVideo.playbackRate = 1.25;
        nextVideo.load();
        nextVideo.play().then(() => {
          nextVideo.playbackRate = 1.25;
          nextVideo.classList.add('active');
          nextImg.classList.remove('active');
          fadeLayers(state.activeVideoLayer, nextLayer);
        }).catch(() => {
          // If video still cannot play, smoothly show high-res scenic image
          nextImg.classList.add('active');
          nextVideo.classList.remove('active');
          fadeLayers(state.activeVideoLayer, nextLayer);
        });
      } else {
        // Fallback to image
        nextImg.classList.add('active');
        nextVideo.classList.remove('active');
        fadeLayers(state.activeVideoLayer, nextLayer);
      }
    });
  }

  // When current clip finishes, advance automatically
  nextVideo.onended = () => {
    if (state.isVideoPlaying) {
      switchDestination(state.currentDestIndex + 1);
    }
  };

  // Accelerated auto-switch timer (3.8 seconds so destinations cycle quickly & gracefully)
  state.videoSwitchTimer = setTimeout(() => {
    if (state.isVideoPlaying) {
      switchDestination(state.currentDestIndex + 1);
    }
  }, 3800);
}

function fadeLayers(oldLayerNum, newLayerNum) {
  const oldVideo = document.getElementById(`hero-video-${oldLayerNum}`);
  const oldImg = document.getElementById(`hero-img-${oldLayerNum}`);
  const newVideo = document.getElementById(`hero-video-${newLayerNum}`);
  const newImg = document.getElementById(`hero-img-${newLayerNum}`);

  if (oldVideo) oldVideo.style.opacity = '0';
  if (oldImg) oldImg.style.opacity = '0';

  if (newVideo && newVideo.classList.contains('active')) newVideo.style.opacity = '1';
  if (newImg && newImg.classList.contains('active')) newImg.style.opacity = '1';

  state.activeVideoLayer = newLayerNum;
}

// Make switchDestination globally accessible
window.switchDestination = switchDestination;

// ============================================================================
// Destination Explorer Section
// ============================================================================
async function initDestinationExplorer() {
  try {
    const res = await fetch('/api/destinations');
    const data = await res.json();
    if (data.success && Array.isArray(data.destinations)) {
      state.destinations = data.destinations;
    }
  } catch (e) {
    console.log('Using default destination library.');
  }

  renderDestinationCards();

  // Filters
  const filterBtns = document.querySelectorAll('.dest-filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeFilter = btn.dataset.filter || 'all';
      renderDestinationCards();
    });
  });
}

function renderDestinationCards() {
  const grid = document.getElementById('destinations-grid');
  if (!grid) return;

  const filtered = state.destinations.filter(d => {
    if (state.activeFilter === 'all') return true;
    return d.region.toLowerCase() === state.activeFilter.toLowerCase();
  });

  grid.innerHTML = filtered.map(dest => `
    <div class="dest-card">
      <div class="dest-card-media">
        <img class="dest-card-img" src="${dest.imageUrl}" alt="${dest.name}" loading="lazy" />
        <span class="dest-card-tag">${dest.region}</span>
      </div>
      <div class="dest-card-content">
        <div>
          <h3 class="dest-card-name">${dest.name}</h3>
          <p class="dest-card-desc">${dest.description}</p>
        </div>
        <div>
          <div class="dest-card-meta">
            <span>⏱️ ${dest.idealDays} Days</span>
            <span>💰 ${dest.budgetEstimate}</span>
          </div>
          <button class="btn-primary dest-card-btn" onclick="populatePlannerWith('${dest.name}', ${dest.idealDays})">
            Plan Trip to ${dest.name}
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

window.populatePlannerWith = function(destName, days = 5) {
  const destInput = document.getElementById('planner-destination');
  const durationInput = document.getElementById('planner-duration');
  const durationValBadge = document.getElementById('duration-val-badge');

  if (destInput) destInput.value = destName;
  if (durationInput) durationInput.value = days;
  if (durationValBadge) durationValBadge.innerText = `${days} Days`;

  // Smooth scroll to planner
  const plannerSec = document.getElementById('planner');
  if (plannerSec) {
    plannerSec.scrollIntoView({ behavior: 'smooth' });
    destInput?.focus();
  }
  showToast(`Selected ${destName} in Trip Planner!`, 'info');
};

// ============================================================================
// AI Trip Planner Form Logic
// ============================================================================
function initPlannerForm() {
  // Duration slider handler
  const durationSlider = document.getElementById('planner-duration');
  const durationValBadge = document.getElementById('duration-val-badge');
  if (durationSlider && durationValBadge) {
    durationSlider.addEventListener('input', (e) => {
      durationValBadge.innerText = `${e.target.value} Days`;
    });
  }

  // Quick Chips in Planner
  const chips = document.querySelectorAll('.dest-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const destInput = document.getElementById('planner-destination');
      if (destInput) {
        destInput.value = chip.dataset.dest || chip.innerText.trim();
        destInput.focus();
      }
    });
  });

  // Travel Style selector: allow multiple styles to be selected.
  const styleCards = document.querySelectorAll('.style-card');

  const syncTravelStyleCards = () => {
    styleCards.forEach(card => {
      const isSelected = state.selectedStyles.includes(card.dataset.style || '');
      card.classList.toggle('selected', isSelected);
      card.setAttribute('aria-checked', String(isSelected));
    });
  };

  const toggleTravelStyle = (card) => {
    const style = card.dataset.style;
    if (!style) return;

    const index = state.selectedStyles.indexOf(style);
    if (index >= 0) {
      // Keep at least one travel style selected.
      if (state.selectedStyles.length === 1) {
        showToast('Please keep at least one travel style selected.', 'error');
        return;
      }
      state.selectedStyles.splice(index, 1);
    } else {
      state.selectedStyles.push(style);
    }

    syncTravelStyleCards();
  };

  styleCards.forEach(card => {
    card.addEventListener('click', () => toggleTravelStyle(card));
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleTravelStyle(card);
      }
    });
  });
  syncTravelStyleCards();

  // Hero Quick Form Handlers
  const heroQuickBtn = document.getElementById('hero-quick-plan-btn');
  if (heroQuickBtn) {
    heroQuickBtn.addEventListener('click', () => {
      const heroDest = document.getElementById('hero-quick-dest')?.value;
      const heroDays = document.getElementById('hero-quick-days')?.value;
      if (heroDest) {
        populatePlannerWith(heroDest, heroDays || 5);
      } else {
        document.getElementById('planner')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // Main Form Submit
  const form = document.getElementById('trip-planner-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await handleTripGeneration();
    });
  }
}

async function handleTripGeneration() {
  const destination = document.getElementById('planner-destination')?.value.trim();
  const startingLocation = document.getElementById('planner-starting-loc')?.value.trim();
  const travelers = document.getElementById('planner-travelers')?.value || 2;
  const duration = document.getElementById('planner-duration')?.value || 5;
  const travelDate = document.getElementById('planner-date')?.value || '';
  const budget = document.getElementById('planner-budget')?.value || 40000;
  const currency = document.getElementById('planner-currency')?.value || 'INR';
  const accommodationPreference = document.getElementById('planner-accommodation')?.value || 'Hotel';
  const foodPreference = document.getElementById('planner-food')?.value || 'No Preference';
  const transportation = document.getElementById('planner-transport')?.value || 'Mixed';
  const additionalPreferences = document.getElementById('planner-notes')?.value || '';

  // Validation
  if (!destination) {
    showToast('Please enter a destination to plan your trip.', 'error');
    document.getElementById('planner-destination')?.focus();
    return;
  }

  const payload = {
    destination,
    startingLocation,
    travelers,
    duration,
    travelDate,
    budget,
    currency,
    travelStyle: state.selectedStyles.join(', ') || 'Adventure',
    accommodationPreference,
    foodPreference,
    transportation,
    additionalPreferences,
  };

  showLoading(true);

  try {
    const response = await fetch('/api/generate-trip', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!data.success || !data.trip) {
      throw new Error(data.error || 'Failed to generate itinerary');
    }

    state.currentTrip = data.trip;
    renderItinerary(data.trip);
    showToast(`✨ Breathtaking ${destination} Itinerary Generated!`, 'success');

    // Scroll to results smoothly
    setTimeout(() => {
      document.getElementById('itinerary-result')?.scrollIntoView({ behavior: 'smooth' });
    }, 300);

  } catch (error) {
    console.error('Trip generation error:', error);
    showToast(error.message || 'Error communicating with AI service. Please try again.', 'error');
  } finally {
    showLoading(false);
  }
}

// Multi-stage animated loading screen
let loadingInterval = null;
function showLoading(show) {
  const overlay = document.getElementById('loading-overlay');
  const stepText = document.getElementById('loading-step-text');
  const subtext = document.getElementById('loading-subtext');

  if (!overlay) return;

  if (show) {
    overlay.classList.add('active');
    const steps = [
      { main: 'Connecting to Google Gemini AI...', sub: 'Initializing intelligence engine...' },
      { main: 'Finding hidden gems & top sights...', sub: 'Curating authentic experiences...' },
      { main: 'Structuring day-by-day routes...', sub: 'Optimizing daily travel timings...' },
      { main: 'Calculating budget breakdowns...', sub: 'Estimating stay, meals, and transit...' },
      { main: 'Finalizing packing list & travel tips...', sub: 'Polishing your dream adventure...' }
    ];
    let stepIdx = 0;
    if (stepText) stepText.innerText = steps[0].main;
    if (subtext) subtext.innerText = steps[0].sub;

    loadingInterval = setInterval(() => {
      stepIdx = (stepIdx + 1) % steps.length;
      if (stepText) stepText.innerText = steps[stepIdx].main;
      if (subtext) subtext.innerText = steps[stepIdx].sub;
    }, 1800);
  } else {
    clearInterval(loadingInterval);
    overlay.classList.remove('active');
  }
}

// ============================================================================
// Render Generated Itinerary & Modules
// ============================================================================
function renderItinerary(trip) {
  const container = document.getElementById('itinerary-result');
  if (!container) return;

  container.classList.add('active');

  // Render Hero Header
  renderItineraryHero(trip);

  // Render Tabs content
  renderDayTimeline(trip);
  renderBudgetBreakdown(trip);
  renderHighlights(trip);
  renderHotelSuggestions(trip);
  renderFoodSection(trip);
  renderTransportSection(trip);
  renderPackingList(trip);
  renderTravelTips(trip);

  // Initialize Tabs click handlers
  initItineraryTabs();

  // Attach Result Action Buttons
  attachResultActions(trip);
}

function renderItineraryHero(trip) {
  const heroEl = document.getElementById('itinerary-hero-container');
  if (!heroEl) return;

  heroEl.innerHTML = `
    <div class="result-hero-card glass-panel">
      <span class="result-hero-tag">AI-ENGINEERED TRAVEL BLUEPRINT</span>
      <h2 class="result-hero-title">${trip.destination}</h2>
      <p class="result-hero-tagline font-serif">${trip.overview?.tagline || 'Your Personalized Adventure'}</p>
      <p class="result-hero-summary">${trip.overview?.summary || ''}</p>
      
      <div class="result-metrics-bar">
        <div class="metric-pill">
          <span class="metric-icon">⏱️</span>
          <div class="metric-details">
            <span class="metric-val">${trip.duration} Days</span>
            <span class="metric-desc">Duration</span>
          </div>
        </div>
        <div class="metric-pill">
          <span class="metric-icon">👥</span>
          <div class="metric-details">
            <span class="metric-val">${trip.travelers} Travelers</span>
            <span class="metric-desc">Party Size</span>
          </div>
        </div>
        <div class="metric-pill">
          <span class="metric-icon">💰</span>
          <div class="metric-details">
            <span class="metric-val">${trip.currency} ${Number(trip.budgetTotal).toLocaleString()}</span>
            <span class="metric-desc">Budget Goal</span>
          </div>
        </div>
        <div class="metric-pill">
          <span class="metric-icon">🎒</span>
          <div class="metric-details">
            <span class="metric-val">${trip.travelStyle}</span>
            <span class="metric-desc">Travel Style</span>
          </div>
        </div>
        <div class="metric-pill">
          <span class="metric-icon">🌤️</span>
          <div class="metric-details">
            <span class="metric-val">${trip.overview?.bestTimeToVisit || 'Spring / Autumn'}</span>
            <span class="metric-desc">Best Season</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDayTimeline(trip) {
  const container = document.getElementById('panel-timeline');
  if (!container) return;

  container.innerHTML = `
    <div class="timeline-container">
      ${trip.days.map(day => `
        <div class="day-card glass-panel">
          <div class="day-header">
            <div class="day-title-wrap">
              <div class="day-number-badge">${day.day}</div>
              <div>
                <h3 class="day-heading">${day.title}</h3>
                <span class="day-theme-tag">${day.theme || 'Exploration & Culture'}</span>
              </div>
            </div>
            <div class="day-cost-badge">
              Est. Day Cost: ${trip.currency} ${Number(day.estimatedDailyCost || 0).toLocaleString()}
            </div>
          </div>

          <div class="day-schedule-grid">
            <div class="period-card">
              <div class="period-title">🌅 Morning</div>
              <div class="period-place">${day.morning?.place || 'Scenic Morning Exploration'}</div>
              <p class="period-activity">${day.morning?.activity || ''}</p>
              ${day.morning?.tips ? `<div class="period-tip">💡 ${day.morning.tips}</div>` : ''}
            </div>

            <div class="period-card">
              <div class="period-title">☀️ Afternoon</div>
              <div class="period-place">${day.afternoon?.place || 'Cultural Highlight & Viewpoint'}</div>
              <p class="period-activity">${day.afternoon?.activity || ''}</p>
              ${day.afternoon?.tips ? `<div class="period-tip">💡 ${day.afternoon.tips}</div>` : ''}
            </div>

            <div class="period-card">
              <div class="period-title">🌙 Evening</div>
              <div class="period-place">${day.evening?.place || 'Sunset Stroll & Dining'}</div>
              <p class="period-activity">${day.evening?.activity || ''}</p>
              ${day.evening?.tips ? `<div class="period-tip">💡 ${day.evening.tips}</div>` : ''}
            </div>
          </div>

          <div class="day-footer-row">
            <div class="day-food-info">
              <span class="day-footer-icon">🍽️</span>
              <div>
                <strong>Culinary Suggestions:</strong><br/>
                Lunch: ${day.food?.lunchSuggestion || 'Local specialty'}<br/>
                Dinner: ${day.food?.dinnerSuggestion || 'Atmospheric tavern'}
                ${day.food?.specialty ? `<br/><em>Must try: ${day.food.specialty}</em>` : ''}
              </div>
            </div>
            <div class="day-transport-info">
              <span class="day-footer-icon">🚗</span>
              <div>
                <strong>Transit:</strong><br/>
                ${day.transportation || 'Local cabs or scenic walk'}
              </div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderBudgetBreakdown(trip) {
  const container = document.getElementById('panel-budget');
  if (!container) return;

  const b = trip.budgetBreakdown || {};
  const total = b.totalEstimated || trip.budgetTotal || 45000;
  const curr = b.currency || trip.currency || 'INR';

  const stayPct = Math.round(((b.accommodation || 0) / total) * 100) || 38;
  const transPct = Math.round(((b.transportation || 0) / total) * 100) || 22;
  const foodPct = Math.round(((b.food || 0) / total) * 100) || 20;
  const actPct = Math.round(((b.activities || 0) / total) * 100) || 12;
  const shopPct = Math.round(((b.shopping || 0) / total) * 100) || 5;
  const miscPct = Math.round(((b.miscellaneous || 0) / total) * 100) || 3;

  container.innerHTML = `
    <div class="budget-overview-card glass-panel">
      <div class="budget-stats-grid">
        <div class="budget-box">
          <div class="budget-box-label">Estimated Total</div>
          <div class="budget-box-val">${curr} ${Number(total).toLocaleString()}</div>
        </div>
        <div class="budget-box">
          <div class="budget-box-label">Daily Average / Party</div>
          <div class="budget-box-val">${curr} ${Math.round(total / (trip.duration || 1)).toLocaleString()}</div>
        </div>
        <div class="budget-box">
          <div class="budget-box-label">Per Traveler Estimate</div>
          <div class="budget-box-val">${curr} ${Math.round(total / (trip.travelers || 1)).toLocaleString()}</div>
        </div>
      </div>

      <div class="budget-progress-container">
        <div class="progress-track">
          <div class="progress-segment bg-stay" style="width: ${stayPct}%" title="Accommodation: ${stayPct}%"></div>
          <div class="progress-segment bg-trans" style="width: ${transPct}%" title="Transit: ${transPct}%"></div>
          <div class="progress-segment bg-food" style="width: ${foodPct}%" title="Food: ${foodPct}%"></div>
          <div class="progress-segment bg-act" style="width: ${actPct}%" title="Activities: ${actPct}%"></div>
          <div class="progress-segment bg-shop" style="width: ${shopPct}%" title="Shopping: ${shopPct}%"></div>
          <div class="progress-segment bg-misc" style="width: ${miscPct}%" title="Misc: ${miscPct}%"></div>
        </div>

        <div class="budget-legend">
          <div class="legend-item"><span class="legend-dot bg-stay"></span> 🏨 Stay: ${curr} ${(b.accommodation || 0).toLocaleString()} (${stayPct}%)</div>
          <div class="legend-item"><span class="legend-dot bg-trans"></span> 🚗 Transport: ${curr} ${(b.transportation || 0).toLocaleString()} (${transPct}%)</div>
          <div class="legend-item"><span class="legend-dot bg-food"></span> 🍜 Food: ${curr} ${(b.food || 0).toLocaleString()} (${foodPct}%)</div>
          <div class="legend-item"><span class="legend-dot bg-act"></span> 🎟️ Activities: ${curr} ${(b.activities || 0).toLocaleString()} (${actPct}%)</div>
          <div class="legend-item"><span class="legend-dot bg-shop"></span> 🛍️ Shopping: ${curr} ${(b.shopping || 0).toLocaleString()} (${shopPct}%)</div>
          <div class="legend-item"><span class="legend-dot bg-misc"></span> 📦 Misc: ${curr} ${(b.miscellaneous || 0).toLocaleString()} (${miscPct}%)</div>
        </div>
      </div>

      <div class="budget-disclaimer">
        ℹ️ <strong>AI-Generated Budget Estimate:</strong> ${b.disclaimer || 'Values are indicative estimates based on typical seasonal rates and market averages. Real-time prices fluctuate based on season and advance reservations.'}
      </div>
    </div>
  `;
}

function renderHighlights(trip) {
  const container = document.getElementById('panel-highlights');
  if (!container) return;

  const h = trip.destinationHighlights || {};
  const attractions = h.topAttractions || [];
  const gems = h.hiddenGems || [];
  const exps = h.bestExperiences || [];
  const areas = h.bestAreasToStay || [];

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 32px;">
      <div>
        <h3 class="font-heading" style="margin-bottom: 16px; font-size: 1.35rem;">🏛️ Top Attractions</h3>
        <div class="highlights-grid">
          ${attractions.map(a => `
            <div class="highlight-card glass-panel">
              <span class="highlight-tag">${a.tag || 'Must Visit'}</span>
              <h4 class="highlight-name">${a.name}</h4>
              <p class="highlight-desc">${a.description}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <div>
        <h3 class="font-heading" style="margin-bottom: 16px; font-size: 1.35rem;">💎 Hidden Gems & Secret Spots</h3>
        <div class="highlights-grid">
          ${gems.map(g => `
            <div class="highlight-card glass-panel">
              <span class="highlight-tag" style="color: var(--accent-purple); background: rgba(129, 140, 248, 0.15)">Insider Spot</span>
              <h4 class="highlight-name">${g.name}</h4>
              <p class="highlight-desc">${g.description}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <div>
        <h3 class="font-heading" style="margin-bottom: 16px; font-size: 1.35rem;">✨ Best Experiences</h3>
        <div class="highlights-grid">
          ${exps.map(e => `
            <div class="highlight-card glass-panel">
              <span class="highlight-tag" style="color: #10b981; background: rgba(16, 185, 129, 0.15)">Unforgettable</span>
              <h4 class="highlight-name">${e.title}</h4>
              <p class="highlight-desc">${e.description}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <div>
        <h3 class="font-heading" style="margin-bottom: 16px; font-size: 1.35rem;">📍 Recommended Neighborhoods to Stay</h3>
        <div class="highlights-grid">
          ${areas.map(ar => `
            <div class="highlight-card glass-panel">
              <span class="highlight-tag">${ar.tier || 'Central'}</span>
              <h4 class="highlight-name">${ar.area}</h4>
              <p class="highlight-desc">${ar.why}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderHotelSuggestions(trip) {
  const container = document.getElementById('panel-hotels');
  if (!container) return;

  const hotels = trip.hotelSuggestions || {};
  const budget = hotels.budgetStay || {};
  const comfort = hotels.comfortStay || {};
  const luxury = hotels.luxuryStay || {};

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 24px;">
      <div class="hotel-cards-grid">
        <div class="hotel-card glass-panel">
          <div>
            <span class="hotel-tier">Budget Friendly</span>
            <h4 class="hotel-name">${budget.name || 'Cozy Travelers Inn'}</h4>
            <div class="hotel-price">${budget.estimatedPrice || 'Economical'}</div>
            <p class="hotel-desc">${budget.description || 'Clean, comfortable, and well-connected.'}</p>
          </div>
          <div class="hotel-location">📍 ${budget.location || 'Central Transit Area'}</div>
        </div>

        <div class="hotel-card glass-panel" style="border-color: rgba(56, 189, 248, 0.5)">
          <div>
            <span class="hotel-tier" style="color: var(--accent-purple)">Comfort & Boutique</span>
            <h4 class="hotel-name">${comfort.name || 'Heritage Boutique Lodge'}</h4>
            <div class="hotel-price">${comfort.estimatedPrice || 'Mid-range'}</div>
            <p class="hotel-desc">${comfort.description || 'Charming local decor, delicious breakfast, and scenic rooftop.'}</p>
          </div>
          <div class="hotel-location">📍 ${comfort.location || 'Old Town / City Hub'}</div>
        </div>

        <div class="hotel-card glass-panel">
          <div>
            <span class="hotel-tier" style="color: #f59e0b">Luxury Resort</span>
            <h4 class="hotel-name">${luxury.name || 'Royal Grand Palace & Spa'}</h4>
            <div class="hotel-price">${luxury.estimatedPrice || 'Premium Luxury'}</div>
            <p class="hotel-desc">${luxury.description || 'Five-star indulgence, world-class dining, and spa wellness.'}</p>
          </div>
          <div class="hotel-location">📍 ${luxury.location || 'Scenic Valley / Exclusive Zone'}</div>
        </div>
      </div>

      <div class="budget-disclaimer">
        ℹ️ <strong>AI Accommodation Advisory:</strong> ${hotels.disclaimer || 'Hotel suggestions are curated for travel planning and budget estimation. WanderAI does not claim real-time vacancy availability. Direct reservations with the hotel or booking platform are recommended.'}
      </div>
    </div>
  `;
}

function renderFoodSection(trip) {
  const container = document.getElementById('panel-food');
  if (!container) return;

  const f = trip.foodRecommendations || {};
  const dishes = f.mustTryDishes || [];
  const veg = f.vegetarianHighlights || [];
  const hubs = f.popularFoodHubs || [];

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 28px;">
      <div class="glass-panel" style="padding: 24px;">
        <h4 class="font-heading" style="margin-bottom: 8px;">🍷 Culinary Culture Overview</h4>
        <p style="color: var(--text-secondary); line-height: 1.6;">${f.cuisineOverview || 'Rich culinary flavors shaped by native heritage and regional produce.'}</p>
      </div>

      <div>
        <h3 class="font-heading" style="margin-bottom: 16px;">🍲 Must-Try Signature Dishes</h3>
        <div class="highlights-grid">
          ${dishes.map(d => `
            <div class="highlight-card glass-panel">
              <span class="highlight-tag" style="background: rgba(244, 63, 94, 0.15); color: var(--accent-rose)">${d.category || 'Specialty'}</span>
              <h4 class="highlight-name">${d.name}</h4>
              <p class="highlight-desc">${d.description}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <div>
        <h3 class="font-heading" style="margin-bottom: 16px;">🥗 Vegetarian Delights</h3>
        <div class="highlights-grid">
          ${veg.map(v => `
            <div class="highlight-card glass-panel">
              <span class="highlight-tag" style="background: rgba(16, 185, 129, 0.15); color: #10b981">Vegetarian</span>
              <h4 class="highlight-name">${v.name}</h4>
              <p class="highlight-desc">${v.description}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <div>
        <h3 class="font-heading" style="margin-bottom: 16px;">🏮 Bustling Food Markets & Streets</h3>
        <div class="highlights-grid">
          ${hubs.map(hub => `
            <div class="highlight-card glass-panel">
              <span class="highlight-tag">Food Hub</span>
              <h4 class="highlight-name">${hub.name}</h4>
              <p class="highlight-desc">${hub.description}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderTransportSection(trip) {
  const container = document.getElementById('panel-transport');
  if (!container) return;

  const t = trip.transportationPlan || {};
  const cityOpts = t.cityTransportOptions || [];

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 24px;">
      <div class="highlights-grid">
        <div class="highlight-card glass-panel">
          <div class="period-title">✈️ Airport / Station to Hotel</div>
          <p class="highlight-desc" style="margin-top: 10px;">${t.airportOrStationToHotel || 'Prepaid airport taxi or direct express train.'}</p>
        </div>

        <div class="highlight-card glass-panel">
          <div class="period-title">🏙️ Daily City Commuting</div>
          <ul style="margin-top: 10px; padding-left: 18px; color: var(--text-secondary); display: flex; flex-direction: column; gap: 6px;">
            ${cityOpts.map(opt => `<li>${opt}</li>`).join('')}
          </ul>
        </div>

        <div class="highlight-card glass-panel">
          <div class="period-title">🚆 Intercity & Day Trips</div>
          <p class="highlight-desc" style="margin-top: 10px;">${t.intercityAdvice || 'Reserve scenic day-tour cabs or high-speed rail 24-48 hours in advance.'}</p>
          <div style="margin-top: 14px; font-weight: 700; color: var(--accent-blue);">
            Estimated Transport: ${t.estimatedTotalTransport || `${trip.currency} ${Math.round((trip.budgetTotal || 40000) * 0.22)}`}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderPackingList(trip) {
  const container = document.getElementById('panel-packing');
  if (!container) return;

  const p = trip.packingList || {};
  const categories = [
    { title: '👕 Clothes & Layering', key: 'clothes', items: p.clothes || [] },
    { title: '📄 Travel Documents', key: 'documents', items: p.documents || [] },
    { title: '🔋 Tech & Electronics', key: 'electronics', items: p.electronics || [] },
    { title: '💊 Health & Medicines', key: 'medicines', items: p.medicines || [] },
    { title: '🎒 Essential Accessories', key: 'travelAccessories', items: p.travelAccessories || [] },
    { title: '🌦️ Weather Specific Items', key: 'weatherSpecific', items: p.weatherSpecific || [] },
  ];

  // Retrieve checked states from localStorage
  const savedChecksKey = `wanderai_packing_${trip.destination}_${trip.duration}`;
  const checkedMap = JSON.parse(localStorage.getItem(savedChecksKey) || '{}');

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 20px;">
      <div style="display: flex; align-items: center; justify-content: space-between;">
        <p style="color: var(--text-secondary); font-size: 0.92rem;">
          Interactive checklist. Check off items as you pack; progress is automatically saved!
        </p>
        <button class="btn-secondary" style="padding: 6px 14px; font-size: 0.8rem;" onclick="resetPackingChecklist('${savedChecksKey}')">
          Reset Checklist
        </button>
      </div>

      <div class="packing-grid">
        ${categories.map(cat => `
          <div class="packing-category-card glass-panel">
            <h4 class="packing-cat-title">${cat.title}</h4>
            <ul class="packing-items-list">
              ${cat.items.map((item, idx) => {
                const itemKey = `${cat.key}_${idx}`;
                const isChecked = !!checkedMap[itemKey];
                return `
                  <li>
                    <label class="packing-item-label ${isChecked ? 'checked' : ''}">
                      <input type="checkbox" class="packing-checkbox" 
                             data-key="${itemKey}" 
                             ${isChecked ? 'checked' : ''} 
                             onchange="togglePackingItem('${savedChecksKey}', '${itemKey}', this)" />
                      <span>${item}</span>
                    </label>
                  </li>
                `;
              }).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

window.togglePackingItem = function(storageKey, itemKey, checkboxEl) {
  const checkedMap = JSON.parse(localStorage.getItem(storageKey) || '{}');
  checkedMap[itemKey] = checkboxEl.checked;
  localStorage.setItem(storageKey, JSON.stringify(checkedMap));

  const label = checkboxEl.closest('.packing-item-label');
  if (label) {
    label.classList.toggle('checked', checkboxEl.checked);
  }
};

window.resetPackingChecklist = function(storageKey) {
  localStorage.removeItem(storageKey);
  if (state.currentTrip) renderPackingList(state.currentTrip);
  showToast('Packing checklist reset', 'info');
};

function renderTravelTips(trip) {
  const container = document.getElementById('panel-tips');
  if (!container) return;

  const t = trip.travelTips || {};
  const customs = t.localCustoms || [];
  const safety = t.safetyTips || [];
  const docs = t.importantDocuments || [];

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 24px;">
      <div class="glass-panel" style="padding: 24px; border-left: 4px solid var(--accent-blue);">
        <h4 class="font-heading" style="margin-bottom: 8px;">🌤️ Typical Weather & Climate Guidance</h4>
        <p style="color: var(--text-secondary); line-height: 1.6;">${t.weatherAdvice || 'Pleasant during days with cooler evening breezes.'}</p>
        <p style="margin-top: 8px; font-weight: 600; color: var(--accent-blue);">Typical Temperature: ${t.temperatureRange || '15°C - 25°C'}</p>
      </div>

      <div class="highlights-grid">
        <div class="highlight-card glass-panel">
          <div class="period-title">🤝 Local Customs & Etiquette</div>
          <ul style="margin-top: 10px; padding-left: 18px; color: var(--text-secondary); display: flex; flex-direction: column; gap: 8px;">
            ${customs.map(c => `<li>${c}</li>`).join('')}
          </ul>
        </div>

        <div class="highlight-card glass-panel">
          <div class="period-title">🛡️ Safety & Health Precautions</div>
          <ul style="margin-top: 10px; padding-left: 18px; color: var(--text-secondary); display: flex; flex-direction: column; gap: 8px;">
            ${safety.map(s => `<li>${s}</li>`).join('')}
          </ul>
        </div>

        <div class="highlight-card glass-panel">
          <div class="period-title">💳 Money & Connectivity</div>
          <div style="margin-top: 10px; color: var(--text-secondary); line-height: 1.55;">
            <strong>Currency & Tipping:</strong><br/>
            ${t.moneyAndTipping || 'Cards accepted in town; carry modest cash for markets.'}<br/><br/>
            <strong>Mobile SIM & WiFi:</strong><br/>
            ${t.connectivityAndSim || 'Good 4G/5G coverage in main tourist hubs.'}
          </div>
        </div>
      </div>
    </div>
  `;
}

function initItineraryTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetId = btn.dataset.tab;
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) targetPanel.classList.add('active');
    });
  });
}

function attachResultActions(trip) {
  // Save Trip Button
  const saveBtn = document.getElementById('btn-save-trip');
  if (saveBtn) {
    saveBtn.onclick = () => saveTripToStorage(trip);
  }

  // Share Trip Button
  const shareBtn = document.getElementById('btn-share-trip');
  if (shareBtn) {
    shareBtn.onclick = () => shareTripText(trip);
  }

  // Print Button
  const printBtn = document.getElementById('btn-print-trip');
  if (printBtn) {
    printBtn.onclick = () => window.print();
  }

  // Modify Button
  const modifyBtn = document.getElementById('btn-modify-trip');
  if (modifyBtn) {
    modifyBtn.onclick = () => {
      document.getElementById('planner')?.scrollIntoView({ behavior: 'smooth' });
    };
  }
}

// ============================================================================
// Save Trips, LocalStorage & My Trips Manager
// ============================================================================
function initSavedTrips() {
  loadSavedTrips();
  renderSavedTrips();

  // Search input
  const searchInput = document.getElementById('my-trips-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      renderSavedTrips(e.target.value.toLowerCase().trim());
    });
  }

  // Clear all button
  const clearBtn = document.getElementById('btn-clear-trips');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (state.savedTrips.length === 0) return;
      if (confirm('Are you sure you want to clear your saved trips history?')) {
        state.savedTrips = [];
        localStorage.setItem('wanderai_saved_trips', JSON.stringify([]));
        renderSavedTrips();
        showToast('Trip history cleared', 'info');
      }
    });
  }
}

function loadSavedTrips() {
  try {
    const raw = localStorage.getItem('wanderai_saved_trips');
    state.savedTrips = raw ? JSON.parse(raw) : [];
  } catch (e) {
    state.savedTrips = [];
  }
}

function saveTripToStorage(trip) {
  if (!trip) return;
  loadSavedTrips();

  // Create clean saved item
  const savedItem = {
    id: 'trip_' + Date.now(),
    destination: trip.destination,
    duration: trip.duration,
    budget: trip.budgetTotal,
    currency: trip.currency,
    travelStyle: trip.travelStyle,
    travelers: trip.travelers,
    createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    fullTrip: trip
  };

  // Prepend to list
  state.savedTrips.unshift(savedItem);
  localStorage.setItem('wanderai_saved_trips', JSON.stringify(state.savedTrips));

  renderSavedTrips();
  showToast(`💾 Saved ${trip.destination} to "My Trips"!`, 'success');

  // Also switch to My Trips view or highlight
  const myTripsSec = document.getElementById('my-trips');
  if (myTripsSec) {
    const badge = document.getElementById('my-trips-count');
    if (badge) badge.innerText = state.savedTrips.length;
  }
}

function renderSavedTrips(filterText = '') {
  const container = document.getElementById('saved-trips-grid');
  const countBadge = document.getElementById('my-trips-count');
  if (countBadge) countBadge.innerText = state.savedTrips.length;

  if (!container) return;

  const filtered = state.savedTrips.filter(item => {
    if (!filterText) return true;
    return item.destination.toLowerCase().includes(filterText) ||
           item.travelStyle.toLowerCase().includes(filterText);
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-trips-state">
        <div class="empty-trips-icon">🗺️</div>
        <h4 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 8px;">No Saved Trips Yet</h4>
        <p style="color: var(--text-secondary); margin-bottom: 20px;">Generate your dream travel itinerary above and click "Save This Trip"!</p>
        <button class="btn-primary" onclick="document.getElementById('planner').scrollIntoView({behavior: 'smooth'})">
          Plan a New Trip
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(item => `
    <div class="saved-trip-card glass-panel">
      <div>
        <div class="saved-trip-header">
          <h3 class="saved-trip-dest">${item.destination}</h3>
          <span class="saved-trip-date">${item.createdAt}</span>
        </div>
        <div class="saved-trip-chips">
          <span class="trip-chip">⏱️ ${item.duration} Days</span>
          <span class="trip-chip">💰 ${item.currency} ${Number(item.budget).toLocaleString()}</span>
          <span class="trip-chip">🎒 ${item.travelStyle}</span>
        </div>
      </div>
      <div class="saved-trip-actions">
        <button class="btn-icon" onclick="viewSavedTrip('${item.id}')" title="View Full Itinerary">
          👁️ View
        </button>
        <button class="btn-icon" onclick="duplicateSavedTrip('${item.id}')" title="Modify in Planner">
          🔄 Duplicate
        </button>
        <button class="btn-icon delete" onclick="deleteSavedTrip('${item.id}')" title="Delete Saved Trip">
          🗑️ Delete
        </button>
      </div>
    </div>
  `).join('');
}

window.viewSavedTrip = function(tripId) {
  const item = state.savedTrips.find(t => t.id === tripId);
  if (!item || !item.fullTrip) return;

  state.currentTrip = item.fullTrip;
  renderItinerary(item.fullTrip);
  document.getElementById('itinerary-result')?.scrollIntoView({ behavior: 'smooth' });
  showToast(`Loaded ${item.destination} itinerary!`, 'info');
};

window.duplicateSavedTrip = function(tripId) {
  const item = state.savedTrips.find(t => t.id === tripId);
  if (!item) return;

  populatePlannerWith(item.destination, item.duration);
  const budgetInput = document.getElementById('planner-budget');
  if (budgetInput && item.budget) budgetInput.value = item.budget;
  showToast(`Pre-filled planner with ${item.destination}!`, 'info');
};

window.deleteSavedTrip = function(tripId) {
  state.savedTrips = state.savedTrips.filter(t => t.id !== tripId);
  localStorage.setItem('wanderai_saved_trips', JSON.stringify(state.savedTrips));
  renderSavedTrips();
  showToast('Trip removed from saved trips', 'info');
};

function shareTripText(trip) {
  if (!trip) return;

  const text = `✈️ WanderAI Itinerary: ${trip.destination} (${trip.duration} Days)
🎒 Style: ${trip.travelStyle} | 💰 Budget: ${trip.currency} ${trip.budgetTotal}
✨ Tagline: "${trip.overview?.tagline || ''}"

Top Sights: ${trip.destinationHighlights?.topAttractions?.map(a => a.name).join(', ') || ''}

Planned with WanderAI – Smart AI Trip Planner`;

  navigator.clipboard.writeText(text).then(() => {
    showToast('📋 Trip summary copied to clipboard!', 'success');
  }).catch(() => {
    showToast('Could not copy to clipboard automatically.', 'error');
  });
}

// ============================================================================
// Floating AI Travel Assistant Chatbot + Browser Voice Features
// ============================================================================
function initAIChat() {
  const toggleBtn = document.getElementById('ai-assistant-toggle');
  const chatWindow = document.getElementById('ai-chat-window');
  const closeBtn = document.getElementById('chat-close-btn');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const micBtn = document.getElementById('chat-mic-btn');
  const voiceToggleBtn = document.getElementById('chat-voice-toggle');
  const voiceStatus = document.getElementById('chat-voice-status');
  const promptsBar = document.querySelectorAll('.prompt-chip');

  let recognition = null;
  let isListening = false;
  let voiceRepliesEnabled = localStorage.getItem('wanderai_voice_replies') === 'true';
  const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

  const setVoiceStatus = (message) => {
    if (voiceStatus) voiceStatus.textContent = message;
  };

  const updateVoiceToggle = () => {
    if (!voiceToggleBtn) return;
    voiceToggleBtn.textContent = voiceRepliesEnabled ? '🔊 Voice replies: On' : '🔇 Voice replies: Off';
    voiceToggleBtn.classList.toggle('active', voiceRepliesEnabled);
    voiceToggleBtn.setAttribute('aria-pressed', String(voiceRepliesEnabled));
    voiceToggleBtn.title = voiceRepliesEnabled ? 'Turn spoken replies off' : 'Turn spoken replies on';
  };

  const updateMicButton = () => {
    if (!micBtn) return;
    micBtn.classList.toggle('listening', isListening);
    micBtn.setAttribute('aria-pressed', String(isListening));
    micBtn.textContent = isListening ? '⏹️' : '🎙️';
    micBtn.title = isListening ? 'Stop listening' : 'Speak your question';
    micBtn.setAttribute('aria-label', micBtn.title);
  };

  const speakReply = (text) => {
    if (!voiceRepliesEnabled || !('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(String(text).replace(/\n+/g, '. '));
    utterance.lang = 'en-IN';
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  updateVoiceToggle();
  updateMicButton();

  if (voiceToggleBtn) {
    voiceToggleBtn.addEventListener('click', () => {
      voiceRepliesEnabled = !voiceRepliesEnabled;
      localStorage.setItem('wanderai_voice_replies', String(voiceRepliesEnabled));
      updateVoiceToggle();
      if (!voiceRepliesEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
      if (voiceRepliesEnabled && !('speechSynthesis' in window)) {
        showToast('Spoken replies are not supported in this browser.', 'error');
        setVoiceStatus('Spoken replies are not supported in this browser.');
        return;
      }
      setVoiceStatus(voiceRepliesEnabled
        ? 'Voice replies are on. New WanderAI answers will be read aloud.'
        : 'Voice replies are off. Tap the speaker button to hear future answers.');
    });
  }

  if (SpeechRecognitionAPI) {
    recognition = new SpeechRecognitionAPI();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      isListening = true;
      updateMicButton();
      setVoiceStatus('Listening… Speak your travel question now.');
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      if (input) input.value = transcript.trim();

      const lastResult = event.results[event.results.length - 1];
      if (lastResult && lastResult.isFinal && input && input.value.trim()) {
        setVoiceStatus('Got it! Sending your question to WanderAI…');
        if (form) form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }
    };

    recognition.onerror = (event) => {
      const message = event.error === 'not-allowed'
        ? 'Microphone access was blocked. Allow microphone access in your browser settings.'
        : event.error === 'no-speech'
          ? 'No speech was detected. Tap the mic and try again.'
          : 'Voice input had a problem. Please try again or type your question.';
      setVoiceStatus(message);
      if (event.error !== 'aborted') showToast(message, 'error');
    };

    recognition.onend = () => {
      isListening = false;
      updateMicButton();
      if (voiceStatus && voiceStatus.textContent.startsWith('Listening')) {
        setVoiceStatus('Voice input is ready. Tap the mic to ask another question.');
      }
    };
  } else {
    if (micBtn) micBtn.title = 'Voice input requires Chrome or Microsoft Edge';
    setVoiceStatus('Voice input works in supported browsers such as Chrome or Edge. You can still type your questions.');
  }

  if (micBtn) {
    micBtn.addEventListener('click', () => {
      if (!recognition) {
        showToast('Voice input is supported in Chrome or Microsoft Edge. Please type your question in this browser.', 'error');
        return;
      }
      if (isListening) {
        recognition.stop();
        return;
      }
      try {
        input?.focus();
        recognition.start();
      } catch (error) {
        showToast('The microphone is already starting. Please try again in a moment.', 'info');
      }
    });
  }

  if (toggleBtn && chatWindow) {
    toggleBtn.addEventListener('click', () => {
      chatWindow.classList.toggle('open');
      if (chatWindow.classList.contains('open')) input?.focus();
    });
  }

  if (closeBtn && chatWindow) {
    closeBtn.addEventListener('click', () => {
      chatWindow.classList.remove('open');
      if (isListening && recognition) recognition.stop();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    });
  }

  // Suggestion chips
  promptsBar.forEach(chip => {
    chip.addEventListener('click', () => {
      if (input) {
        input.value = chip.innerText.trim();
        form?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }
    });
  });

  // Chat message submit
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const message = input?.value.trim();
      if (!message) return;

      if (isListening && recognition) recognition.stop();
      input.value = '';
      appendChatMessage('user', message);

      const loadingBubble = appendChatMessage('assistant', 'WanderAI is thinking…');

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message,
            history: state.chatHistory,
            tripContext: state.currentTrip ? {
              destination: state.currentTrip.destination,
              duration: state.currentTrip.duration,
              budgetTotal: state.currentTrip.budgetTotal,
              currency: state.currentTrip.currency
            } : null
          })
        });

        const data = await response.json();
        if (loadingBubble) loadingBubble.remove();

        if (data.success && data.reply) {
          appendChatMessage('assistant', data.reply);
          state.chatHistory.push({ role: 'user', content: message });
          state.chatHistory.push({ role: 'assistant', content: data.reply });
          speakReply(data.reply);
          setVoiceStatus(voiceRepliesEnabled
            ? 'WanderAI answered. Playing the spoken reply…'
            : 'WanderAI answered. Turn on voice replies to hear the answer aloud.');
        } else {
          const errorReply = data.error || 'I had a momentary slip in connection. Please try again!';
          appendChatMessage('assistant', errorReply);
          speakReply(errorReply);
        }
      } catch (err) {
        if (loadingBubble) loadingBubble.remove();
        const errorReply = 'I could not connect to WanderAI travel service right now. Please check your network and try again.';
        appendChatMessage('assistant', errorReply);
        speakReply(errorReply);
      }
    });
  }
}

function appendChatMessage(role, text) {
  const body = document.getElementById('chat-body');
  if (!body) return null;

  const msgDiv = document.createElement('div');
  msgDiv.className = `chat-msg ${role}`;
  msgDiv.innerText = text;

  body.appendChild(msgDiv);
  body.scrollTop = body.scrollHeight;
  return msgDiv;
}

// ============================================================================
// Feedback & Star Rating (saved locally in this browser for the demo)
// ============================================================================
function readFeedbackEntries() {
  try {
    const entries = JSON.parse(localStorage.getItem('wanderai_feedback_entries') || '[]');
    if (!Array.isArray(entries)) return [];
    return entries.filter((entry) => entry && Number.isInteger(Number(entry.rating)) && Number(entry.rating) >= 1 && Number(entry.rating) <= 5)
      .map((entry) => ({
        name: typeof entry.name === 'string' ? entry.name.slice(0, 40) : '',
        rating: Number(entry.rating),
        comment: typeof entry.comment === 'string' ? entry.comment.slice(0, 500) : '',
        createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : new Date().toISOString()
      }));
  } catch (error) {
    return [];
  }
}

function initFeedback() {
  const form = document.getElementById('feedback-form');
  const starPicker = document.getElementById('feedback-star-picker');
  const ratingLabel = document.getElementById('feedback-rating-label');
  const status = document.getElementById('feedback-status');
  const commentInput = document.getElementById('feedback-comment');
  const starButtons = starPicker ? Array.from(starPicker.querySelectorAll('.feedback-star')) : [];
  const ratingNames = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
  let selectedRating = 0;

  const updateStarPicker = (hoverRating = 0) => {
    starButtons.forEach((button) => {
      const rating = Number(button.dataset.rating);
      button.classList.toggle('selected', rating <= selectedRating);
      button.classList.toggle('hovered', hoverRating > 0 && rating <= hoverRating);
      button.setAttribute('aria-pressed', String(rating === selectedRating));
    });
    if (ratingLabel) ratingLabel.textContent = selectedRating ? `${selectedRating}/5 — ${ratingNames[selectedRating]}` : 'Select a star rating';
  };

  starButtons.forEach((button) => {
    button.addEventListener('mouseenter', () => updateStarPicker(Number(button.dataset.rating)));
    button.addEventListener('focus', () => updateStarPicker(Number(button.dataset.rating)));
    button.addEventListener('mouseleave', () => updateStarPicker());
    button.addEventListener('blur', () => updateStarPicker());
    button.addEventListener('click', () => {
      selectedRating = Number(button.dataset.rating);
      updateStarPicker();
    });
    button.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
        event.preventDefault();
        const next = starButtons[Math.min(starButtons.length - 1, Number(button.dataset.rating))];
        next?.focus();
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
        event.preventDefault();
        const previous = starButtons[Math.max(0, Number(button.dataset.rating) - 2)];
        previous?.focus();
      }
    });
  });

  const renderFeedback = () => {
    const entries = readFeedbackEntries();
    const averageElement = document.getElementById('feedback-average');
    const starsElement = document.getElementById('feedback-average-stars');
    const countElement = document.getElementById('feedback-count');
    const reviewsElement = document.getElementById('feedback-reviews');
    const average = entries.length ? entries.reduce((total, entry) => total + entry.rating, 0) / entries.length : 0;

    if (averageElement) averageElement.textContent = entries.length ? average.toFixed(1) : '—';
    if (countElement) countElement.textContent = String(entries.length);
    if (starsElement) {
      starsElement.textContent = entries.length ? '★'.repeat(Math.round(average)) + '☆'.repeat(5 - Math.round(average)) : '☆☆☆☆☆';
      starsElement.setAttribute('aria-label', entries.length ? `Average rating ${average.toFixed(1)} out of 5` : 'No ratings yet');
    }

    if (!reviewsElement) return;
    reviewsElement.replaceChildren();
    if (!entries.length) {
      const empty = document.createElement('div');
      empty.className = 'feedback-empty glass-panel';
      empty.textContent = 'No reviews yet. Be the first to share your experience!';
      reviewsElement.appendChild(empty);
      return;
    }

    entries.slice(0, 6).forEach((entry) => {
      const card = document.createElement('article');
      card.className = 'feedback-review-card glass-panel';

      const top = document.createElement('div');
      top.className = 'feedback-review-top';
      const identity = document.createElement('div');
      const name = document.createElement('strong');
      name.className = 'feedback-review-name';
      name.textContent = entry.name.trim() || 'Anonymous traveler';
      const date = document.createElement('span');
      date.className = 'feedback-review-date';
      const parsedDate = new Date(entry.createdAt);
      date.textContent = Number.isNaN(parsedDate.getTime()) ? 'Recently submitted' : parsedDate.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
      identity.append(name, date);

      const stars = document.createElement('span');
      stars.className = 'feedback-review-stars';
      stars.textContent = '★'.repeat(entry.rating) + '☆'.repeat(5 - entry.rating);
      stars.setAttribute('aria-label', `${entry.rating} out of 5 stars`);
      top.append(identity, stars);
      card.appendChild(top);

      const comment = document.createElement('p');
      comment.className = 'feedback-review-comment';
      comment.textContent = entry.comment.trim() || 'Shared a rating without a written comment.';
      card.appendChild(comment);
      reviewsElement.appendChild(card);
    });
  };

  if (commentInput) {
    commentInput.addEventListener('input', () => {
      // The HTML maxlength also limits the text; this counter remains low-noise for the demo.
      const note = commentInput.parentElement?.querySelector('.feedback-character-note');
      if (note) note.textContent = `${commentInput.value.length}/500 characters`;
    });
  }

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (status) {
        status.classList.remove('error');
        status.textContent = '';
      }
      if (!selectedRating) {
        if (status) {
          status.textContent = 'Please choose a star rating before submitting.';
          status.classList.add('error');
        }
        showToast('Please choose a star rating first.', 'error');
        starButtons[0]?.focus();
        return;
      }

      const name = String(document.getElementById('feedback-name')?.value || '').trim().slice(0, 40);
      const comment = String(commentInput?.value || '').trim().slice(0, 500);
      const entries = readFeedbackEntries();
      entries.unshift({ name, rating: selectedRating, comment, createdAt: new Date().toISOString() });
      try {
        localStorage.setItem('wanderai_feedback_entries', JSON.stringify(entries.slice(0, 100)));
      } catch (error) {
        if (status) {
          status.textContent = 'Could not save feedback in this browser. Check your browser storage settings.';
          status.classList.add('error');
        }
        return;
      }

      renderFeedback();
      form.reset();
      selectedRating = 0;
      updateStarPicker();
      const characterNote = commentInput?.parentElement?.querySelector('.feedback-character-note');
      if (characterNote) characterNote.textContent = 'Up to 500 characters';
      if (status) status.textContent = 'Thank you! Your feedback was saved in this browser.';
      showToast('Thank you for sharing your feedback!', 'success');
    });
  }

  renderFeedback();
  updateStarPicker();
}

// ============================================================================
// Modals & College Viva Guide
// ============================================================================
function initModals() {
  const vivaBtn = document.getElementById('btn-open-viva');
  const modal = document.getElementById('viva-modal');
  const closeBtn = document.getElementById('viva-close-btn');

  if (vivaBtn && modal) {
    vivaBtn.addEventListener('click', (e) => {
      e.preventDefault();
      modal.classList.add('open');
    });
  }

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('open');
    });
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  }
}

// ============================================================================
// Navigation & Mobile Drawer
// ============================================================================
function initNavigation() {
  const mobileToggle = document.getElementById('mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      const isVisible = navLinks.style.display === 'flex';
      navLinks.style.display = isVisible ? 'none' : 'flex';
      if (!isVisible) {
        navLinks.style.position = 'absolute';
        navLinks.style.top = 'var(--nav-height)';
        navLinks.style.left = '0';
        navLinks.style.right = '0';
        navLinks.style.background = 'var(--bg-glass)';
        navLinks.style.flexDirection = 'column';
        navLinks.style.padding = '24px';
        navLinks.style.backdropFilter = 'blur(20px)';
        navLinks.style.borderBottom = '1px solid var(--border-glass)';
      }
    });
  }
}

// ============================================================================
// Toast Notification Engine
// ============================================================================
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const icon = type === 'success' ? '✅' : type === 'error' ? '⚠️' : 'ℹ️';
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
