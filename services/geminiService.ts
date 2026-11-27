import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Google Gemini API client
const apiKey = process.env.GEMINI_API_KEY || '';

let aiClient: GoogleGenAI | null = null;
if (apiKey) {
  aiClient = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface TripRequest {
  destination: string;
  startingLocation?: string;
  travelers: number | string;
  duration: number | string;
  travelDate?: string;
  budget: number | string;
  currency: string;
  travelStyle: string;
  accommodationPreference: string;
  foodPreference: string;
  transportation: string;
  additionalPreferences?: string;
}

export interface DayItinerary {
  day: number;
  title: string;
  theme?: string;
  morning: {
    place: string;
    activity: string;
    tips?: string;
  };
  afternoon: {
    place: string;
    activity: string;
    tips?: string;
  };
  evening: {
    place: string;
    activity: string;
    tips?: string;
  };
  food: {
    lunchSuggestion: string;
    dinnerSuggestion: string;
    specialty: string;
  };
  transportation: string;
  estimatedDailyCost: number;
}

export interface TripPlan {
  destination: string;
  duration: number;
  travelers: number;
  travelDate: string;
  budgetTotal: number;
  currency: string;
  travelStyle: string;
  overview: {
    tagline: string;
    summary: string;
    highlightsText: string;
    bestTimeToVisit: string;
  };
  budgetBreakdown: {
    accommodation: number;
    transportation: number;
    food: number;
    activities: number;
    shopping: number;
    miscellaneous: number;
    totalEstimated: number;
    currency: string;
    disclaimer: string;
  };
  days: DayItinerary[];
  destinationHighlights: {
    topAttractions: Array<{ name: string; description: string; tag: string }>;
    hiddenGems: Array<{ name: string; description: string }>;
    bestExperiences: Array<{ title: string; description: string }>;
    bestAreasToStay: Array<{ area: string; why: string; tier: string }>;
  };
  hotelSuggestions: {
    budgetStay: { name: string; estimatedPrice: string; description: string; location: string };
    comfortStay: { name: string; estimatedPrice: string; description: string; location: string };
    luxuryStay: { name: string; estimatedPrice: string; description: string; location: string };
    disclaimer: string;
  };
  foodRecommendations: {
    mustTryDishes: Array<{ name: string; description: string; category: string }>;
    vegetarianHighlights: Array<{ name: string; description: string }>;
    popularFoodHubs: Array<{ name: string; description: string }>;
    cuisineOverview: string;
  };
  transportationPlan: {
    airportOrStationToHotel: string;
    cityTransportOptions: string[];
    intercityAdvice: string;
    estimatedTotalTransport: string;
  };
  packingList: {
    clothes: string[];
    documents: string[];
    electronics: string[];
    medicines: string[];
    travelAccessories: string[];
    weatherSpecific: string[];
  };
  travelTips: {
    weatherAdvice: string;
    temperatureRange: string;
    localCustoms: string[];
    safetyTips: string[];
    moneyAndTipping: string;
    connectivityAndSim: string;
    importantDocuments: string[];
  };
}

/**
 * Generate a complete, highly structured trip itinerary using Google Gemini API
 */
export async function generateTripPlan(params: TripRequest): Promise<TripPlan> {
  const durationNum = parseInt(String(params.duration), 10) || 3;
  const budgetNum = parseFloat(String(params.budget)) || 35000;
  const travelersNum = parseInt(String(params.travelers), 10) || 2;
  const currencyStr = params.currency || 'INR';

  const systemInstruction = `You are WanderAI, an elite, world-class AI travel architect and concierge.
Your mission is to craft deeply personalized, realistic, authentic, and awe-inspiring travel itineraries.
Ensure all day plans are logical (no impossible travel times across cities in one morning).
You must output strictly valid, well-formed JSON matching the specified structure without markdown code blocks, backticks, or extraneous commentary.
All currency values must align with the provided currency: ${currencyStr}.
The itinerary must contain exactly ${durationNum} days (Day 1 through Day ${durationNum}).
Always provide accurate, inspiring cultural context, authentic food suggestions, and safety tips. When multiple travel styles are selected, blend all of them throughout the itinerary instead of prioritizing only one.`;

  const prompt = `Generate a comprehensive ${durationNum}-day travel plan for ${params.destination}.
User Parameters:
- Starting Location: ${params.startingLocation || 'Not specified'}
- Number of Travelers: ${travelersNum}
- Trip Duration: ${durationNum} days
- Target Travel Date / Season: ${params.travelDate || 'Upcoming season'}
- Target Total Budget: ${budgetNum} ${currencyStr}
- Selected Travel Styles (combine all listed styles in the itinerary): ${params.travelStyle || 'Balanced Adventure'}
- Accommodation Preference: ${params.accommodationPreference || 'Comfort Hotel'}
- Food Preference: ${params.foodPreference || 'No Preference'}
- Transportation: ${params.transportation || 'Mixed'}
- Additional Preferences/Notes: ${params.additionalPreferences || 'None'}

Return a single JSON object with the following schema:
{
  "destination": "${params.destination}",
  "duration": ${durationNum},
  "travelers": ${travelersNum},
  "travelDate": "${params.travelDate || 'Flexible'}",
  "budgetTotal": ${budgetNum},
  "currency": "${currencyStr}",
  "travelStyle": "${params.travelStyle || 'Adventure'}",
  "overview": {
    "tagline": "A punchy, evocative tagline (e.g. 'High Passes, Ancient Monasteries & Starlit Nights')",
    "summary": "2-3 rich paragraphs detailing what makes this personalized trip unforgettable.",
    "highlightsText": "Key takeaway highlights",
    "bestTimeToVisit": "Best months and seasons to visit"
  },
  "budgetBreakdown": {
    "accommodation": number,
    "transportation": number,
    "food": number,
    "activities": number,
    "shopping": number,
    "miscellaneous": number,
    "totalEstimated": number,
    "currency": "${currencyStr}",
    "disclaimer": "AI-generated estimate based on typical market rates. Prices vary by season and booking dates."
  },
  "days": [
    {
      "day": 1,
      "title": "Day theme (e.g. Arrival, Acclimatization & Old Bazaars)",
      "morning": { "place": "Name of morning landmark", "activity": "Detailed immersive activity", "tips": "Helpful tip" },
      "afternoon": { "place": "Name of afternoon spot", "activity": "Detailed afternoon activity", "tips": "Helpful tip" },
      "evening": { "place": "Evening spot or sunset point", "activity": "Evening dinner or stroll", "tips": "Helpful tip" },
      "food": { "lunchSuggestion": "Specific dish & venue style", "dinnerSuggestion": "Specific dish & venue style", "specialty": "Must try item" },
      "transportation": "How to move around on this day",
      "estimatedDailyCost": number
    }
  ],
  "destinationHighlights": {
    "topAttractions": [
      { "name": "Attraction name", "description": "Why it's essential", "tag": "Iconic / UNESCO / Scenic" }
    ],
    "hiddenGems": [
      { "name": "Secret viewpoint or local haunt", "description": "Insider details" }
    ],
    "bestExperiences": [
      { "title": "Experience title", "description": "What you do" }
    ],
    "bestAreasToStay": [
      { "area": "Neighborhood name", "why": "Why stay here", "tier": "Budget / Central / Scenic" }
    ]
  },
  "hotelSuggestions": {
    "budgetStay": { "name": "Suggested hotel/hostel name", "estimatedPrice": "Price per night in ${currencyStr}", "description": "Vibe and perks", "location": "Neighborhood" },
    "comfortStay": { "name": "Suggested boutique hotel name", "estimatedPrice": "Price per night in ${currencyStr}", "description": "Vibe and perks", "location": "Neighborhood" },
    "luxuryStay": { "name": "Suggested 5-star or heritage resort", "estimatedPrice": "Price per night in ${currencyStr}", "description": "Vibe and perks", "location": "Neighborhood" },
    "disclaimer": "AI curated suggestions for planning. Live booking or guaranteed vacancies require direct reservation."
  },
  "foodRecommendations": {
    "mustTryDishes": [
      { "name": "Dish name", "description": "Flavor profile & ingredients", "category": "Street Food / Traditional / Dessert" }
    ],
    "vegetarianHighlights": [
      { "name": "Dish name", "description": "Vegetarian option details" }
    ],
    "popularFoodHubs": [
      { "name": "Market/Street name", "description": "What to order there" }
    ],
    "cuisineOverview": "Overview of regional culinary identity and flavors"
  },
  "transportationPlan": {
    "airportOrStationToHotel": "Best way from airport/train station to city center with duration and cost",
    "cityTransportOptions": ["Metro/Subway details", "Taxis & Ride-sharing apps", "Bicycle/Walking friendliness"],
    "intercityAdvice": "How to connect to neighboring scenic spots or day trips",
    "estimatedTotalTransport": "Total estimated transport cost"
  },
  "packingList": {
    "clothes": ["Item 1", "Item 2", "Item 3", "Item 4"],
    "documents": ["Item 1", "Item 2", "Item 3"],
    "electronics": ["Item 1", "Item 2", "Item 3"],
    "medicines": ["Item 1", "Item 2", "Item 3"],
    "travelAccessories": ["Item 1", "Item 2", "Item 3"],
    "weatherSpecific": ["Item 1", "Item 2", "Item 3"]
  },
  "travelTips": {
    "weatherAdvice": "Typical climate guidance for ${params.destination} during ${params.travelDate || 'the requested period'}",
    "temperatureRange": "Expected temperature range (e.g. 15°C - 24°C)",
    "localCustoms": ["Custom 1", "Custom 2", "Custom 3"],
    "safetyTips": ["Tip 1", "Tip 2", "Tip 3"],
    "moneyAndTipping": "Currency advice, card acceptance vs cash, tipping etiquette",
    "connectivityAndSim": "Best local SIM/eSIM, WiFi availability",
    "importantDocuments": ["Passport / ID", "Permits / Visas required if any", "Travel Insurance"]
  }
}`;

  if (!aiClient) {
    // If no API key configured, use dynamic intelligent fallback generator
    console.warn('WanderAI: GEMINI_API_KEY not configured. Utilizing dynamic fallback trip builder.');
    return generateFallbackTripPlan(params);
  }

  try {
    const response = await aiClient.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error('Empty response received from Gemini API');
    }

    // Parse JSON safely
    const cleanedText = responseText.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsedData = JSON.parse(cleanedText) as TripPlan;

    // Validate essential keys
    if (!parsedData.destination || !Array.isArray(parsedData.days) || parsedData.days.length === 0) {
      throw new Error('Incomplete trip structure generated from AI');
    }

    return parsedData;
  } catch (error: any) {
    console.error('Error generating trip with Gemini API:', error);
    // Graceful fallback so demo never crashes
    return generateFallbackTripPlan(params);
  }
}

/**
 * Chat with WanderAI Travel Assistant
 */
export async function chatWithAssistant(
  message: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }> = [],
  tripContext?: any
): Promise<string> {
  if (!aiClient) {
    return generateAssistantFallbackReply(message, tripContext);
  }

  try {
    const systemInstruction = `You are WanderAI, an enthusiastic, cultured, and immensely knowledgeable AI Travel Assistant.
You specialize in worldwide destinations, itineraries, flight/train route hacks, local delicacies, cultural etiquette, hidden spots, and budget management.
Respond warmly with concise, highly actionable travel advice. Use bullet points and emojis tastefully.
${tripContext ? `Current trip context: Destination is ${tripContext.destination}, ${tripContext.duration || 'several'} days, budget ${tripContext.budgetTotal || ''} ${tripContext.currency || ''}.` : ''}`;

    // Build contents for multi-turn or single turn
    const contents: any[] = [];
    for (const msg of history.slice(-6)) {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      });
    }
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8,
      },
    });

    return response.text || 'I apologize, I am temporarily having trouble reaching the travel knowledge base. Please try asking again!';
  } catch (err: any) {
    console.error('Gemini chat error:', err);
    return generateAssistantFallbackReply(message, tripContext);
  }
}

/**
 * High-quality dynamic fallback plan generator for offline or quota safety
 */
function generateFallbackTripPlan(params: TripRequest): TripPlan {
  const dest = params.destination.trim() || 'Ladakh';
  const duration = parseInt(String(params.duration), 10) || 5;
  const travelers = parseInt(String(params.travelers), 10) || 2;
  const budget = parseFloat(String(params.budget)) || 45000;
  const currency = params.currency || 'INR';
  const style = params.travelStyle || 'Adventure';

  // Realistic budget allocation
  const accommodation = Math.round(budget * 0.38);
  const transportation = Math.round(budget * 0.22);
  const food = Math.round(budget * 0.20);
  const activities = Math.round(budget * 0.12);
  const shopping = Math.round(budget * 0.05);
  const miscellaneous = Math.round(budget * 0.03);

  const days: DayItinerary[] = [];
  for (let i = 1; i <= duration; i++) {
    const dailyCost = Math.round((budget / duration) * 0.95);
    days.push({
      day: i,
      title: i === 1 ? `Arrival, Check-in & First Exploration of ${dest}` :
             i === duration ? `Grand Finale & Souvenir Stroll in ${dest}` :
             `Immersive Sightseeing & Local Culture in ${dest} (Day ${i})`,
      theme: i === 1 ? 'Acclimatization & Orientation' : i === duration ? 'Farewell & Scenic Sunset' : 'Deep Discovery',
      morning: {
        place: `Iconic Landmark & Historic District of ${dest}`,
        activity: `Begin the morning exploring scenic architectural highlights and capturing panoramic photographs in ${dest}.`,
        tips: 'Visit early around 8:30 AM to beat the mid-day rush.'
      },
      afternoon: {
        place: `Cultural Quarter & Artisan Walk in ${dest}`,
        activity: `Engage with local traditions, visit craft workshops, and explore scenic viewpoints overlooking the valley or bay.`,
        tips: 'Carry water and keep comfortable walking footwear.'
      },
      evening: {
        place: `Vibrant Night Bazaar & Sunset Point`,
        activity: `Witness a mesmerizing twilight over ${dest} followed by an evening culinary journey with authentic local delights.`,
        tips: 'Try warm local tea and freshly prepared regional delicacies.'
      },
      food: {
        lunchSuggestion: `Traditional ${dest} lunch platter at a popular local tavern`,
        dinnerSuggestion: `Cozy dining experience with ambient music and regional specialties`,
        specialty: `Celebrated authentic ${dest} dish recommended by locals`
      },
      transportation: params.transportation || 'Pre-arranged local cab / tourist taxi',
      estimatedDailyCost: dailyCost
    });
  }

  return {
    destination: dest,
    duration: duration,
    travelers: travelers,
    travelDate: params.travelDate || 'Upcoming',
    budgetTotal: budget,
    currency: currency,
    travelStyle: style,
    overview: {
      tagline: `Unforgettable ${style} Journey through the Heart of ${dest}`,
      summary: `Embark on an intricately planned ${duration}-day journey crafted for ${travelers} traveler(s). Experience the finest vistas, local flavors, and cultural soul of ${dest} while staying comfortably within your ${budget} ${currency} budget.`,
      highlightsText: `Handpicked attractions, culinary hotspots, seamless daily transfers, and insider packing tips.`,
      bestTimeToVisit: `Spring and Autumn months offer the most pleasant weather and clearest skies.`
    },
    budgetBreakdown: {
      accommodation,
      transportation,
      food,
      activities,
      shopping,
      miscellaneous,
      totalEstimated: budget,
      currency,
      disclaimer: 'AI-generated estimate based on typical seasonal averages. Please confirm real-time prices upon booking.'
    },
    days,
    destinationHighlights: {
      topAttractions: [
        { name: `${dest} Central Historic Core`, description: 'Iconic architectural marvel and vibrant cultural center.', tag: 'Must Visit' },
        { name: `${dest} Panoramic Summit`, description: 'Breathtaking 360-degree viewpoint over the landscape.', tag: 'Scenic' },
        { name: `Heritage Bazaar & Craft Row`, description: 'Centuries-old market filled with spices, textiles, and artifacts.', tag: 'Cultural' }
      ],
      hiddenGems: [
        { name: `Quiet Riverbank / Old Village Trail`, description: 'A peaceful retreat away from conventional tourist crowds.' },
        { name: `Secret Sunset Roastery`, description: 'Cozy café offering artisan beverages and untouched horizon views.' }
      ],
      bestExperiences: [
        { title: 'Golden Hour Photography Walk', description: 'Capture pristine lighting across traditional streets and nature.' },
        { title: 'Local Cooking & Tasting Session', description: 'Discover age-old culinary secrets from native masters.' }
      ],
      bestAreasToStay: [
        { area: 'City Center / Old Town', why: 'Walking distance to major cafes and historic sights.', tier: 'Central' },
        { area: 'Riverside / Hillside Retreat', why: 'Tranquil ambiance with scenic mountain or water views.', tier: 'Scenic' }
      ]
    },
    hotelSuggestions: {
      budgetStay: {
        name: `${dest} Travelers Haven`,
        estimatedPrice: `${Math.round(accommodation / duration * 0.5)} ${currency}/night`,
        description: 'Clean, social atmosphere with complimentary high-speed WiFi and friendly travel desk.',
        location: 'Old Town Perimeter'
      },
      comfortStay: {
        name: `${dest} Boutique Heritage Hotel`,
        estimatedPrice: `${Math.round(accommodation / duration)} ${currency}/night`,
        description: 'Charming regional decor, comfortable modern amenities, and rooftop dining.',
        location: 'City Center'
      },
      luxuryStay: {
        name: `The Grand ${dest} Resort & Spa`,
        estimatedPrice: `${Math.round(accommodation / duration * 1.8)} ${currency}/night`,
        description: 'Five-star hospitality, infinity pool, luxury suites, and panoramic mountain/sea views.',
        location: 'Exclusive Estate Zone'
      },
      disclaimer: 'AI-generated suggestions for budget and planning. Availability and actual tariffs vary by season.'
    },
    foodRecommendations: {
      mustTryDishes: [
        { name: `Classic ${dest} Thali / Signature Plate`, description: 'A curated assortment of regional curries, warm breads, and condiments.', category: 'Traditional' },
        { name: `Crispy Street Pastries & Fritters`, description: 'Freshly fried savory snacks popular in the evening markets.', category: 'Street Food' },
        { name: `Heritage Dessert / Sweet Delight`, description: 'Slow-cooked artisanal sweet infused with cardamon and nuts.', category: 'Dessert' }
      ],
      vegetarianHighlights: [
        { name: 'Fresh Farm Vegetable Curry', description: 'Locally grown seasonal vegetables simmered in mild aromatic spices.' },
        { name: 'Stuffed Flatbreads & Lentil Broth', description: 'Nutritious, hearty, and served with house-churned butter.' }
      ],
      popularFoodHubs: [
        { name: 'Main Bazaar Food Street', description: 'Packed with bustling street food stalls and fragrant tea stalls.' },
        { name: 'Artisan Cafe Quarter', description: 'Bohemian cafes serving espresso, organic salads, and fresh bakes.' }
      ],
      cuisineOverview: `The cuisine of ${dest} is celebrated for vibrant spices, seasonal harvest, and comforting aromas that reflect generations of regional hospitality.`
    },
    transportationPlan: {
      airportOrStationToHotel: `Pre-paid taxi or airport shuttle takes approximately 25-45 minutes depending on traffic.`,
      cityTransportOptions: [
        'Local public transport / city buses for economical commuting',
        'App-based cabs or metered auto-rickshaws for convenience',
        'Scooter or bicycle rental for relaxed local cruising'
      ],
      intercityAdvice: 'Book intercity train or taxi rentals at least 24 hours in advance for the best rates.',
      estimatedTotalTransport: `${transportation} ${currency}`
    },
    packingList: {
      clothes: ['Layered clothing (breathable tees + light fleece)', 'Comfortable walking sneakers', 'Modest attire for heritage/temple sites', 'Windproof jacket'],
      documents: ['Government photo ID / Passport & copies', 'Flight/hotel confirmation vouchers', 'Emergency contacts list'],
      electronics: ['High-capacity power bank', 'Multi-plug travel adapter', 'Camera with extra memory cards', 'Headphones'],
      medicines: ['Personal prescription medications', 'Motion sickness tablets', 'First-aid kit with bandages & antiseptic', 'Digestive antacids'],
      travelAccessories: ['Polarized sunglasses', 'Refillable insulated water bottle', 'Compact travel umbrella', 'Daypack bag'],
      weatherSpecific: ['SPF 50+ sunscreen', 'Lip balm with moisturizers', 'Thermal innerwear (if cold season)']
    },
    travelTips: {
      weatherAdvice: `Typical climate is pleasant during the daytime with cool breezes in the late evenings. Layered clothing is strongly recommended.`,
      temperatureRange: `Expect temperatures between 14°C and 26°C.`,
      localCustoms: [
        'Dress respectfully when visiting religious and heritage monuments.',
        'Always ask permission before photographing local residents or artisans.',
        'Greet people with a friendly nod or traditional greeting.'
      ],
      safetyTips: [
        'Drink filtered or bottled water.',
        'Keep emergency helpline numbers stored on your phone.',
        'Keep digital copies of all IDs in secure cloud storage.'
      ],
      moneyAndTipping: `Digital payment apps (UPI/Credit Cards) work in major shops, but always carry some cash in ${currency} for remote stops and street markets. 5-10% tipping is customary.`,
      connectivityAndSim: `Good 4G/5G mobile reception is available throughout the main town and highways.`,
      importantDocuments: ['Physical ID Card / Passport', 'Hotel booking vouchers', 'Travel medical insurance card']
    }
  };
}

/**
 * Intelligent fallback reply for chat when API key is pending
 */
function generateAssistantFallbackReply(msg: string, tripContext?: any): string {
  const q = msg.toLowerCase();
  const dest = tripContext?.destination || 'your destination';

  if (q.includes('pack') || q.includes('bring')) {
    return `🎒 **Packing Essentials for ${dest}:**\n- Comfortable walking shoes and moisture-wicking layers\n- Power bank & universal plug adapter\n- Weather gear (compact umbrella or windbreaker)\n- Essential medications & hydration bottle\n- Digital and physical copies of your travel documents.`;
  }
  if (q.includes('kashmir') || q.includes('ladakh')) {
    return `🏔️ **Pro-Tip for High Altitude Himalayas:**\n- Dedicate Day 1 purely to rest and acclimatization in Leh/Srinagar!\n- Drink plenty of water and ginger-lemon-honey tea.\n- Keep warm layers handy as temperatures drop rapidly after sunset.`;
  }
  if (q.includes('paris') || q.includes('romantic')) {
    return `✨ **Romantic Day Idea in Paris:**\n- Morning stroll through Montmartre and Place du Tertre.\n- Relaxing picnic in Jardin du Luxembourg.\n- Sunset Seine river cruise followed by dinner at a quaint Saint-Germain bistro!`;
  }
  if (q.includes('budget') || q.includes('cost') || q.includes('save')) {
    return `💡 **Smart Budget Hacks:**\n- Use multi-day public transit passes instead of hailing individual cabs.\n- Savor lunch specials at authentic neighborhood bistros where locals dine.\n- Book major museum and landmark tickets online in advance to skip premium queues.`;
  }
  return `🌍 **WanderAI Travel Advisor:**\nThat sounds like a wonderful plan for ${dest}! I recommend keeping your schedule flexible with 2 major sights per day so you have time to wander picturesque alleys, discover hidden cafes, and soak in the local vibe. Let me know if you would like custom dining or transit suggestions!`;
}
