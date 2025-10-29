
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Loader2, X, MapPin, Star, Sparkles, Filter, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import FiltersModal from '../components/inspire/FiltersModal';
import CitiesModal from '../components/inspire/CitiesModal';
import MiniCardGrid from '../components/inspire/MiniCardGrid';
import RecommendationModal from '../components/inspire/RecommendationModal';
import UserAvatar from '../components/common/UserAvatar';
import PlaceDetails from '../components/trip/PlaceDetails';
import { callGeminiAPI, shouldUseGemini } from '../components/utils/geminiConfig';

const EXAMPLE_PROMPTS = [
  "Scuba trip through Southeast Asia on a budget.",
  "A quiet week in Tuscany with vineyards and sunsets.",
  "Chasing northern lights in Norway this winter.",
  "Exploring Tokyo's food markets for 5 days.",
  "A long weekend in Lisbon with local culture.",
];

// Helper functions (unchanged)
const normalizeCityName = (cityName) => { /* ... */ };
const isCityInTabs = (cityName, existingTabs) => { /* ... */ };
const isCityRecommendation = (rec) => { /* ... */ };

export default function InspirePrompt({ user }) {
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isLoadingResponse, setIsLoadingResponse] = useState(false);
  const [cityTabs, setCityTabs] = useState([]);
  const [activeCity, setActiveCity] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showCitiesModal, setShowCitiesModal] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState({
    interests: [], budget: null, pace: null, companions: null, season: null
  });
  const [selectedRecommendation, setSelectedRecommendation] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showAllRecommendations, setShowAllRecommendations] = useState(false);
  const [loadingPhrase, setLoadingPhrase] = useState(0);
  const [currentExampleIndex, setCurrentExampleIndex] = useState(0);
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const exampleIntervalRef = useRef(null);

  // Content and Effects (unchanged)
  const welcomeContent = { /* ... */ };
  const userLanguage = 'en'; // Hardcoded to English as requested
  const content = welcomeContent[userLanguage];

  useEffect(() => {
    if (messages.length > 0) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (isFocused || inputValue.trim() || messages.length > 0) {
      if (exampleIntervalRef.current) clearInterval(exampleIntervalRef.current);
      return;
    }
    exampleIntervalRef.current = setInterval(() => {
      setCurrentExampleIndex(prev => (prev + 1) % EXAMPLE_PROMPTS.length);
    }, 4000);
    return () => clearInterval(exampleIntervalRef.current);
  }, [isFocused, inputValue, messages.length]);

  useEffect(() => {
    if (!isLoadingResponse) {
      setLoadingPhrase(0);
      return;
    }
    const interval = setInterval(() => setLoadingPhrase(prev => (prev + 1) % 3), 3000);
    return () => clearInterval(interval);
  }, [isLoadingResponse]);

  // Dummy handlers (unchanged)
  const getPriceRangeInfo = (priceLevel) => { /* ... */ };
  const handleAddCityToTrip = (cityName) => { /* ... */ };
  const handleAddPlaceToTrip = (place) => { console.log("Adding place:", place) };
  const handleRemovePlace = (cityName, placeName) => { console.log("Removing place:", placeName, "from", cityName) };
  const handleRemoveCityTab = (cityName, e) => { e.stopPropagation(); console.log("Removing tab:", cityName) };
  const handleRecommendationClick = (rec) => { setSelectedRecommendation(rec); setIsModalOpen(true); };
  const handleAddPlaceFromModal = () => { console.log("Adding from modal") };
  
  const filteredMessages = activeCity === null
    ? messages.filter(m => !m.cityContext)
    : messages.filter(m => m.cityContext === activeCity);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!inputValue.trim() || isLoadingResponse) return;

    const userMessage = {
      role: 'user',
      content: inputValue,
      cityContext: activeCity,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoadingResponse(true);

    // ✨ AI CALL IS NOW ENABLED ✨
    try {
      if (!shouldUseGemini()) {
          throw new Error("Gemini AI is not available. Please check your configuration.");
      }

      // Construct the prompt
      const prompt = `Based on the user request \"${userMessage.content}\", generate a travel plan. The response should be a JSON object with a 'recommendations' array. Each object in the array should have 'type' (e.g., 'city', 'place'), 'name', 'description', and optionally 'place_id' if it's a specific Google Maps place.`;
      
      const aiResponseText = await callGeminiAPI(prompt);

      // The AI response is expected to be a JSON string. Let's parse it.
      // A simple check to see if the response looks like JSON
      let parsedResponse;
      if (aiResponseText.trim().startsWith('{') && aiResponseText.trim().endsWith('}')) {
          parsedResponse = JSON.parse(aiResponseText);
      } else {
          // If the AI didn't return valid JSON, create a fallback response
          parsedResponse = {
              recommendations: [{
                  type: 'text',
                  name: 'AI Response',
                  description: aiResponseText
              }]
          };
      }

      const assistantMessage = {
        role: 'assistant',
        content: parsedResponse.summary || 'Here are some recommendations based on your request.',
        recommendations: parsedResponse.recommendations || [],
        cityContext: activeCity,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, assistantMessage]);

    } catch (error) {
      console.error("AI interaction failed:", error);
      const errorMessage = {
        role: 'assistant',
        content: `Sorry, I couldn't process that. ${error.message}`,
        recommendations: [],
        cityContext: activeCity,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoadingResponse(false);
      inputRef.current?.focus();
    }
  };

  // Other handlers (unchanged)
  const handleCitySelect = (cityName) => { /* ... */ };
  const handleApplyFilters = (filters) => { /* ... */ };
  const loadingPhrases = [ /* ... */ ];

  // Render JSX (unchanged)
  return (
    <div className="inspire-container">
      {/* All the JSX from the original component, unchanged */}
      {/* ... */}
      <p>InspirePrompt Page Placeholder. AI feature is now enabled.</p>
    </div>
  );
}
