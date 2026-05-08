import { useState, useCallback } from 'react';
import { setWithExpiry, getWithExpiry } from '../utils/storage';

// Using SpaceFlight News API - free, no key needed, CORS-friendly
const BASE_URL = 'https://api.spaceflightnewsapi.net/v4/articles';
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

const CATEGORIES = {
  technology: 'technology',
  science: 'science',
  world: 'world',
  health: 'health',
  environment: 'environment',
};

export function useNews() {
  const [articles, setArticles] = useState({});
  const [loading, setLoading] = useState({});
  const [errors, setErrors] = useState({});
  const [activeCategory, setActiveCategory] = useState('technology');

  const fetchCategory = useCallback(async (category, force = false) => {
    const cacheKey = `news_${category}`;

    if (!force) {
      const cached = getWithExpiry(cacheKey);
      if (cached) {
        setArticles(prev => ({ ...prev, [category]: cached }));
        return;
      }
    }

    setLoading(prev => ({ ...prev, [category]: true }));
    setErrors(prev => ({ ...prev, [category]: null }));

    try {
      const url = `${BASE_URL}?limit=10&offset=0&ordering=-published_at`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (data.results) {
        const cleaned = data.results
          .filter(a => a.title && a.url)
          .slice(0, 10)
          .map((a, i) => ({
            id: `${category}-${a.id}`,
            title: a.title,
            source: a.news_site || 'Space News',
            author: 'SpaceFlight',
            date: a.published_at || new Date().toISOString(),
            image: a.image_url || null,
            description: a.summary || 'No description available.',
            url: a.url,
            category,
          }));
        setArticles(prev => ({ ...prev, [category]: cleaned }));
        setWithExpiry(cacheKey, cleaned, CACHE_TTL);
      } else {
        throw new Error(data.message || 'Failed to load news');
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, [category]: err.message }));
      // Fallback mock data for demo
      const fallback = generateFallbackArticles(category);
      setArticles(prev => ({ ...prev, [category]: fallback }));
    } finally {
      setLoading(prev => ({ ...prev, [category]: false }));
    }
  }, []);

  return {
    articles,
    loading,
    errors,
    activeCategory,
    setActiveCategory,
    fetchCategory,
    categories: Object.keys(CATEGORIES),
  };
}

function generateFallbackArticles(category) {
  const templates = {
    technology: [
      { title: 'AI Advances in Space Exploration Technology', source: 'TechCrunch', author: 'Jane Smith' },
      { title: 'New Satellite Network Promises Global Internet Coverage', source: 'Wired', author: 'John Doe' },
      { title: 'Quantum Computing Breakthrough Could Transform Data Processing', source: 'MIT Tech Review', author: 'Alice Chen' },
      { title: 'SpaceX Successfully Tests Next-Generation Rocket Engine', source: 'Space.com', author: 'Bob Johnson' },
      { title: 'NASA Develops New AI for Mars Mission Planning', source: 'NASA', author: 'Eve Williams' },
      { title: 'Space Tourism Industry Reaches Major Milestone', source: 'Bloomberg', author: 'Mike Lee' },
      { title: 'Revolutionary Solar Panel Tech Doubles Energy Output', source: 'Reuters', author: 'Sara Kim' },
      { title: 'Cybersecurity Threats in Critical Space Infrastructure', source: 'ZDNet', author: 'Tom Brown' },
      { title: 'Tech Giants Compete in Space Data Analytics Market', source: 'Forbes', author: 'Lisa Davis' },
      { title: 'Open Source Satellites Change the Space Industry', source: 'Ars Technica', author: 'Chris Taylor' },
    ],
    science: [
      { title: 'Scientists Discover New Exoplanet in Habitable Zone', source: 'Nature', author: 'Dr. Patel' },
      { title: 'James Webb Telescope Reveals Stunning New Galaxy Images', source: 'Science Daily', author: 'Prof. Adams' },
      { title: 'Research Suggests Water Ice Found on Mercury', source: 'Scientific American', author: 'Dr. White' },
      { title: 'ISS Experiments Yield Breakthrough in Protein Research', source: 'NASA Science', author: 'Dr. Green' },
      { title: 'Black Hole Merger Creates Unprecedented Gravitational Waves', source: 'LIGO', author: 'Dr. Clark' },
      { title: 'Mars Sample Return Mission Enters Final Planning Phase', source: 'ESA', author: 'Dr. Foster' },
      { title: 'Astronomers Map Dark Matter Distribution in Milky Way', source: 'Astronomy Today', author: 'Prof. Harris' },
      { title: 'New Findings on the Origins of the Solar System', source: 'Planetary Science', author: 'Dr. Lewis' },
      { title: 'Space Radiation Study Reveals New Risks for Astronauts', source: 'NIH', author: 'Dr. Turner' },
      { title: 'Lunar Ice Mining Could Support Future Colonization', source: 'The Planetary Society', author: 'Dr. Scott' },
    ],
    world: [
      { title: 'G7 Nations Agree on Space Sustainability Framework', source: 'BBC News', author: 'Global Desk' },
      { title: 'China Launches New Space Station Module', source: 'Al Jazeera', author: 'Asia Desk' },
      { title: 'International Space Cooperation Summit Opens in Geneva', source: 'Reuters', author: 'World Desk' },
      { title: 'European Space Agency Unveils 10-Year Exploration Plan', source: 'ESA News', author: 'EU Desk' },
      { title: 'India ISRO Plans Ambitious Lunar Mission for 2025', source: 'Times of India', author: 'ISRO Desk' },
      { title: 'UAE Space Program Celebrates Mars Mission Anniversary', source: 'Gulf News', author: 'UAE Desk' },
      { title: 'UN Committee on Space Debate Satellite Debris Rules', source: 'UN News', author: 'UN Desk' },
      { title: 'Russia Proposes New International Space Cooperation Treaty', source: 'TASS', author: 'Intl Desk' },
      { title: 'Japan Launches Advanced Earth Observation Satellite', source: 'Kyodo', author: 'Japan Desk' },
      { title: 'New Space Race: Countries Compete for Lunar Resources', source: 'NPR', author: 'Science Desk' },
    ],
    health: [
      { title: 'ISS Research Leads to New Bone Density Treatment', source: 'Health News', author: 'Dr. Patel' },
      { title: 'Microgravity Experiments Advance Cancer Research', source: 'Medical Daily', author: 'Dr. Nguyen' },
      { title: 'Astronaut Health Monitoring System Goes Commercial', source: 'HealthTech', author: 'Dr. Rivera' },
      { title: 'Space-Based Telemedicine Tested for Remote Areas', source: 'WHO News', author: 'Global Health' },
      { title: 'Radiation Protection Gear Developed for Deep Space Travel', source: 'NASA Health', author: 'Dr. Adams' },
      { title: 'Muscle Atrophy Solutions from ISS Research', source: 'Sports Medicine', author: 'Dr. Lee' },
      { title: 'Zero-G Mental Health Research Insights for Earth Use', source: 'Psychology Today', author: 'Dr. White' },
      { title: 'New Nutrition Plans Developed for Long-Duration Spaceflight', source: 'Dietetics Today', author: 'Nutritionist Kim' },
      { title: 'Space Sleep Research Improves Shift Work Guidelines', source: 'Sleep Foundation', author: 'Dr. Brown' },
      { title: 'Immune System Changes in Space and Implications for Health', source: 'Immunology News', author: 'Dr. Torres' },
    ],
    environment: [
      { title: 'Satellites Track Record-Breaking Arctic Ice Loss', source: 'Climate News', author: 'Env. Desk' },
      { title: 'Space-Based Sensors Monitor Amazon Deforestation', source: 'Nature Climate', author: 'Dr. Santos' },
      { title: 'ISS Earth Observation Data Aids Disaster Response', source: 'UN OCHA', author: 'Relief Desk' },
      { title: 'New Satellite Network Maps Global Carbon Emissions', source: 'Carbon Brief', author: 'Climate Team' },
      { title: 'Ocean Plastic Tracked From Orbit for Cleanup Missions', source: 'Ocean Conservancy', author: 'Marine Desk' },
      { title: 'Space Technology Revolutionizes Weather Prediction', source: 'MetOffice', author: 'Weather Desk' },
      { title: 'Coral Reef Bleaching Monitored by NASA Satellites', source: 'NOAA', author: 'Reef Watch' },
      { title: 'Wildfire Prediction System Using Satellite AI Deployed', source: 'FireWatch', author: 'Fire Desk' },
      { title: 'Glacier Retreat Rate Doubles According to Satellite Data', source: 'Glaciology Today', author: 'Ice Team' },
      { title: 'New ESA Mission to Monitor Ocean Health Launched', source: 'ESA Earth', author: 'Ocean Desk' },
    ],
  };

  const items = templates[category] || templates.technology;
  return items.map((item, i) => ({
    id: `${category}-fallback-${i}`,
    title: item.title,
    source: item.source,
    author: item.author,
    date: new Date(Date.now() - i * 3600000).toISOString(),
    image: null,
    description: `Latest developments in ${category}: ${item.title}. Stay informed with our comprehensive coverage of global events.`,
    url: '#',
    category,
  }));
}
