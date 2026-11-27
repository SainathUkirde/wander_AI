import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY || '';
let aiClient = null;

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

export async function generateTripPlan(params) {
  const durationNum = parseInt(params.duration, 10) || 3;
  const budgetNum = parseFloat(params.budget) || 35000;
  const travelersNum = parseInt(params.travelers, 10) || 2;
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

Return a single JSON object.`;

  if (!aiClient) {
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

    const cleanedText = responseText.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Error in generateTripPlan with Gemini:', error);
    return generateFallbackTripPlan(params);
  }
}

export async function chatWithAssistant(message, history = [], tripContext = null) {
  if (!aiClient) {
    return generateAssistantFallbackReply(message, tripContext);
  }

  try {
    const systemInstruction = `You are WanderAI, an enthusiastic, cultured, and immensely knowledgeable AI Travel Assistant.
You specialize in worldwide destinations, itineraries, flight/train route hacks, local delicacies, cultural etiquette, hidden spots, and budget management.
Respond warmly with concise, highly actionable travel advice. Use bullet points and emojis tastefully.
${tripContext ? `Current trip context: Destination is ${tripContext.destination}, ${tripContext.duration || 'several'} days.` : ''}`;

    const contents = [];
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

    return response.text || 'WanderAI is ready to help you plan your next journey!';
  } catch (err) {
    console.error('Error in chatWithAssistant:', err);
    return generateAssistantFallbackReply(message, tripContext);
  }
}

function generateFallbackTripPlan(params) {
  const dest = (params.destination || 'Ladakh').trim();
  const duration = parseInt(params.duration, 10) || 5;
  const travelers = parseInt(params.travelers, 10) || 2;
  const budget = parseFloat(params.budget) || 45000;
  const currency = params.currency || 'INR';
  const style = params.travelStyle || 'Adventure';

  const accommodation = Math.round(budget * 0.38);
  const transportation = Math.round(budget * 0.22);
  const food = Math.round(budget * 0.20);
  const activities = Math.round(budget * 0.12);
  const shopping = Math.round(budget * 0.05);
  const miscellaneous = Math.round(budget * 0.03);

  const days = [];
  for (let i = 1; i <= duration; i++) {
    const dailyCost = Math.round((budget / duration) * 0.95);
    days.push({
      day: i,
      title: i === 1 ? `Arrival, Check-in & First Exploration of ${dest}` :
             i === duration ? `Grand Finale & Souvenir Stroll in ${dest}` :
             `Immersive Sightseeing & Local Culture in ${dest} (Day ${i})`,
      theme: i === 1 ? 'Acclimatization & Orientation' : i === duration ? 'Farewell & Sunset' : 'Deep Discovery',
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
        { name: `Classic ${dest} Signature Platter`, description: 'A curated assortment of regional dishes, warm breads, and condiments.', category: 'Traditional' },
        { name: `Crispy Street Pastries & Fritters`, description: 'Freshly fried savory snacks popular in the evening markets.', category: 'Street Food' },
        { name: `Heritage Dessert / Sweet Delight`, description: 'Slow-cooked artisanal sweet infused with cardamom and nuts.', category: 'Dessert' }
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

function generateAssistantFallbackReply(msg, tripContext) {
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
