import React, { useState, useRef, useEffect } from 'react'
import { Map, MapPin, Navigation, Clock, Users, Heart, BookOpen, Coffee, AlertCircle, Search, X, Filter, Star, Phone, Globe, Calendar } from 'lucide-react'

interface Location {
  id: number
  name: string
  type: 'clinic' | 'academic' | 'social' | 'dining' | 'recreation' | 'administrative'
  description: string
  hours: string
  status: 'open' | 'closed' | 'busy'
  coordinates: { x: number; y: number }
  services?: string[]
  rooms?: string[]
  facilities?: string[]
  amenities?: string[]
  phone?: string
  website?: string
  rating?: number
  tags?: string[]
  events?: string[]
}

interface SearchResult extends Location {
  matchType: 'name' | 'service' | 'tag' | 'description'
  matchText: string
}

const CampusMap: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null)
  const [showCheckInModal, setShowCheckInModal] = useState(false)
  const [activeFilter, setActiveFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [favorites, setFavorites] = useState<number[]>([1, 4])
  const searchRef = useRef<HTMLDivElement>(null)

  const locations: Location[] = [
    {
      id: 1,
      name: 'Health Center',
      type: 'clinic',
      description: 'Campus medical services and emergency care',
      hours: '8:00 AM - 6:00 PM',
      status: 'open',
      coordinates: { x: 25, y: 30 },
      services: ['General Medicine', 'Mental Health', 'Emergency Care', 'Pharmacy', 'Lab Tests'],
      phone: '555-0123',
      website: 'health.university.edu',
      rating: 4.5,
      tags: ['medical', 'emergency', 'pharmacy', 'mental health', 'doctor']
    },
    {
      id: 2,
      name: 'Engineering Building',
      type: 'academic',
      description: 'Computer Science and Engineering classes',
      hours: '7:00 AM - 10:00 PM',
      status: 'open',
      coordinates: { x: 50, y: 40 },
      rooms: ['Room 301 - AI Lab', 'Room 205 - Blockchain Lab', 'Room 150 - Lecture Hall', 'Room 320 - Robotics Lab'],
      phone: '555-0124',
      rating: 4.2,
      tags: ['computer science', 'engineering', 'lab', 'classroom', 'technology', 'AI', 'blockchain']
    },
    {
      id: 3,
      name: 'Student Wellness Center',
      type: 'clinic',
      description: 'Mental health counseling and wellness programs',
      hours: '9:00 AM - 5:00 PM',
      status: 'open',
      coordinates: { x: 70, y: 25 },
      services: ['Counseling', 'Stress Management', 'Peer Support', 'Group Therapy', 'Crisis Intervention'],
      phone: '555-0125',
      rating: 4.8,
      tags: ['mental health', 'counseling', 'therapy', 'wellness', 'support']
    },
    {
      id: 4,
      name: 'Main Library',
      type: 'academic',
      description: 'Main campus library and study spaces',
      hours: '24/7',
      status: 'open',
      coordinates: { x: 40, y: 60 },
      facilities: ['Study Rooms', 'Computer Lab', 'Research Center', 'Quiet Zone', 'Group Study Areas'],
      phone: '555-0126',
      website: 'library.university.edu',
      rating: 4.6,
      tags: ['library', 'study', 'books', 'research', 'quiet', 'computer', '24/7']
    },
    {
      id: 5,
      name: 'Student Union',
      type: 'social',
      description: 'Food court, meeting rooms, and social spaces',
      hours: '7:00 AM - 11:00 PM',
      status: 'busy',
      coordinates: { x: 60, y: 50 },
      amenities: ['Food Court', 'Meeting Rooms', 'Event Space', 'Game Room', 'Lounge Areas'],
      phone: '555-0127',
      rating: 4.3,
      tags: ['food', 'dining', 'social', 'events', 'meetings', 'games'],
      events: ['Career Fair - Today 2PM', 'Movie Night - Friday 7PM']
    },
    {
      id: 6,
      name: 'Sports Medicine Clinic',
      type: 'clinic',
      description: 'Athletic injuries and sports therapy',
      hours: '10:00 AM - 7:00 PM',
      status: 'closed',
      coordinates: { x: 80, y: 70 },
      services: ['Physical Therapy', 'Injury Assessment', 'Rehabilitation', 'Sports Massage'],
      phone: '555-0128',
      rating: 4.4,
      tags: ['sports', 'physical therapy', 'injury', 'rehabilitation', 'massage']
    },
    {
      id: 7,
      name: 'Central Dining Hall',
      type: 'dining',
      description: 'Main campus dining facility with multiple cuisines',
      hours: '7:00 AM - 9:00 PM',
      status: 'open',
      coordinates: { x: 30, y: 70 },
      amenities: ['Italian Station', 'Asian Cuisine', 'Grill', 'Salad Bar', 'Vegan Options'],
      phone: '555-0129',
      rating: 4.1,
      tags: ['dining', 'food', 'restaurant', 'italian', 'asian', 'vegan', 'grill']
    },
    {
      id: 8,
      name: 'Recreation Center',
      type: 'recreation',
      description: 'Fitness center, pool, and sports facilities',
      hours: '6:00 AM - 11:00 PM',
      status: 'open',
      coordinates: { x: 75, y: 45 },
      facilities: ['Gym', 'Swimming Pool', 'Basketball Courts', 'Rock Climbing Wall', 'Yoga Studio'],
      phone: '555-0130',
      rating: 4.7,
      tags: ['gym', 'fitness', 'pool', 'basketball', 'climbing', 'yoga', 'sports']
    },
    {
      id: 9,
      name: 'Administration Building',
      type: 'administrative',
      description: 'Student services, registrar, and administrative offices',
      hours: '8:00 AM - 5:00 PM',
      status: 'open',
      coordinates: { x: 20, y: 50 },
      services: ['Registrar', 'Financial Aid', 'Student Services', 'Admissions', 'Bursar'],
      phone: '555-0131',
      rating: 3.8,
      tags: ['admin', 'registrar', 'financial aid', 'admissions', 'student services']
    },
    {
      id: 10,
      name: 'Science Laboratory Complex',
      type: 'academic',
      description: 'Chemistry, Biology, and Physics laboratories',
      hours: '7:00 AM - 9:00 PM',
      status: 'open',
      coordinates: { x: 65, y: 35 },
      rooms: ['Chem Lab A', 'Bio Lab 1', 'Physics Lab', 'Research Lab 3'],
      phone: '555-0132',
      rating: 4.3,
      tags: ['science', 'chemistry', 'biology', 'physics', 'lab', 'research']
    }
  ]

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    
    if (query.trim() === '') {
      setSearchResults([])
      setShowSearchResults(false)
      return
    }

    const results: SearchResult[] = []
    const queryLower = query.toLowerCase()

    locations.forEach(location => {
      // Search in name
      if (location.name.toLowerCase().includes(queryLower)) {
        results.push({
          ...location,
          matchType: 'name',
          matchText: location.name
        })
        return
      }

      // Search in services
      if (location.services?.some(service => service.toLowerCase().includes(queryLower))) {
        const matchingService = location.services.find(service => 
          service.toLowerCase().includes(queryLower)
        )
        results.push({
          ...location,
          matchType: 'service',
          matchText: matchingService || ''
        })
        return
      }

      // Search in tags
      if (location.tags?.some(tag => tag.toLowerCase().includes(queryLower))) {
        const matchingTag = location.tags.find(tag => 
          tag.toLowerCase().includes(queryLower)
        )
        results.push({
          ...location,
          matchType: 'tag',
          matchText: matchingTag || ''
        })
        return
      }

      // Search in description
      if (location.description.toLowerCase().includes(queryLower)) {
        results.push({
          ...location,
          matchType: 'description',
          matchText: location.description
        })
        return
      }

      // Search in facilities/amenities/rooms
      const allFeatures = [
        ...(location.facilities || []),
        ...(location.amenities || []),
        ...(location.rooms || [])
      ]
      
      if (allFeatures.some(feature => feature.toLowerCase().includes(queryLower))) {
        const matchingFeature = allFeatures.find(feature => 
          feature.toLowerCase().includes(queryLower)
        )
        results.push({
          ...location,
          matchType: 'service',
          matchText: matchingFeature || ''
        })
      }
    })

    setSearchResults(results.slice(0, 8))
    setShowSearchResults(true)
  }

  const handleResultClick = (result: SearchResult) => {
    setSelectedLocation(result)
    setSearchQuery('')
    setSearchResults([])
    setShowSearchResults(false)
  }

  const clearSearch = () => {
    setSearchQuery('')
    setSearchResults([])
    setShowSearchResults(false)
  }

  const toggleFavorite = (locationId: number) => {
    setFavorites(prev => 
      prev.includes(locationId) 
        ? prev.filter(id => id !== locationId)
        : [...prev, locationId]
    )
  }

  const getLocationIcon = (type: Location['type']) => {
    switch(type) {
      case 'clinic':
        return <Heart className="w-4 h-4" />
      case 'academic':
        return <BookOpen className="w-4 h-4" />
      case 'social':
        return <Coffee className="w-4 h-4" />
      case 'dining':
        return <Coffee className="w-4 h-4" />
      case 'recreation':
        return <Users className="w-4 h-4" />
      case 'administrative':
        return <MapPin className="w-4 h-4" />
      default:
        return <MapPin className="w-4 h-4" />
    }
  }

  const getLocationColor = (type: Location['type']) => {
    switch(type) {
      case 'clinic':
        return 'bg-red-500 hover:bg-red-600'
      case 'academic':
        return 'bg-blue-500 hover:bg-blue-600'
      case 'social':
        return 'bg-green-500 hover:bg-green-600'
      case 'dining':
        return 'bg-orange-500 hover:bg-orange-600'
      case 'recreation':
        return 'bg-purple-500 hover:bg-purple-600'
      case 'administrative':
        return 'bg-gray-500 hover:bg-gray-600'
      default:
        return 'bg-gray-500 hover:bg-gray-600'
    }
  }

  const getStatusColor = (status: Location['status']) => {
    switch(status) {
      case 'open':
        return 'bg-green-500'
      case 'closed':
        return 'bg-red-500'
      case 'busy':
        return 'bg-yellow-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getMatchTypeIcon = (matchType: SearchResult['matchType']) => {
    switch(matchType) {
      case 'name':
        return '🏢'
      case 'service':
        return '🔧'
      case 'tag':
        return '🏷️'
      case 'description':
        return '📝'
      default:
        return '🔍'
    }
  }

  const filteredLocations = locations.filter(location => {
    if (activeFilter === 'all') return true
    if (activeFilter === 'favorites') return favorites.includes(location.id)
    return location.type === activeFilter
  })

  const filterOptions = [
    { id: 'all', label: 'All Locations', icon: Map },
    { id: 'favorites', label: 'Favorites', icon: Star },
    { id: 'clinic', label: 'Health & Clinics', icon: Heart },
    { id: 'academic', label: 'Academic', icon: BookOpen },
    { id: 'social', label: 'Social Spaces', icon: Coffee },
    { id: 'dining', label: 'Dining', icon: Coffee },
    { id: 'recreation', label: 'Recreation', icon: Users },
    { id: 'administrative', label: 'Administrative', icon: MapPin },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Interactive Campus Map</h2>
          <p className="text-gray-600 mt-1">Navigate campus and check in to locations</p>
        </div>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2">
          <Navigation className="w-5 h-5" />
          <span>Get Directions</span>
        </button>
      </div>

      {/* Search Bar */}
      <div ref={searchRef} className="relative">
        <div className="flex space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => searchQuery && setShowSearchResults(true)}
              placeholder="Search locations, services, or facilities..."
              className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-lg"
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-3 rounded-lg border transition-colors flex items-center space-x-2 ${
              showFilters ? 'bg-indigo-100 border-indigo-300 text-indigo-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Filter className="w-5 h-5" />
            <span>Filters</span>
          </button>
        </div>

        {/* Search Results Dropdown */}
        {showSearchResults && searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
            <div className="p-2">
              <div className="text-xs text-gray-500 px-3 py-2 border-b border-gray-100">
                {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found
              </div>
              {searchResults.map((result) => (
                <button
                  key={result.id}
                  onClick={() => handleResultClick(result)}
                  className="w-full text-left px-3 py-3 hover:bg-gray-50 rounded-lg transition-colors border-b border-gray-50 last:border-0"
                >
                  <div className="flex items-start space-x-3">
                    <span className="text-lg mt-0.5">{getMatchTypeIcon(result.matchType)}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {result.name}
                        </h4>
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(result.status)}`}></div>
                        {result.rating && (
                          <div className="flex items-center space-x-1">
                            <Star className="w-3 h-3 text-yellow-400 fill-current" />
                            <span className="text-xs text-gray-500">{result.rating}</span>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mb-1">
                        Match: <span className="font-medium">{result.matchText}</span>
                      </p>
                      <p className="text-xs text-gray-400 line-clamp-1">
                        {result.description}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* No Results */}
        {showSearchResults && searchQuery && searchResults.length === 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
            <div className="p-4 text-center">
              <div className="text-gray-400 mb-2">🔍</div>
              <p className="text-sm text-gray-500">No results found for "{searchQuery}"</p>
              <p className="text-xs text-gray-400 mt-1">Try searching for buildings, services, or facilities</p>
            </div>
          </div>
        )}
      </div>

      {/* Filter Buttons */}
      {showFilters && (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
            {filterOptions.map((filter) => {
              const Icon = filter.icon
              return (
                <button
                  key={filter.id}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`px-3 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 text-sm ${
                    activeFilter === filter.id
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{filter.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Map */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="relative bg-gray-100 rounded-lg overflow-hidden" style={{ paddingBottom: '60%' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-blue-50">
              {/* Campus Background */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
                {/* Roads */}
                <path d="M 20 50 L 80 50" stroke="#e5e7eb" strokeWidth="3" fill="none" />
                <path d="M 50 20 L 50 80" stroke="#e5e7eb" strokeWidth="3" fill="none" />
                
                {/* Buildings Background */}
                <rect x="15" y="15" width="20" height="20" fill="#f3f4f6" rx="2" />
                <rect x="65" y="15" width="20" height="15" fill="#f3f4f6" rx="2" />
                <rect x="35" y="55" width="15" height="20" fill="#f3f4f6" rx="2" />
                <rect x="70" y="65" width="20" height="15" fill="#f3f4f6" rx="2" />
              </svg>

              {/* Location Markers */}
              {filteredLocations.map((location) => (
                <div key={location.id} className="absolute transform -translate-x-1/2 -translate-y-1/2"
                     style={{ left: `${location.coordinates.x}%`, top: `${location.coordinates.y}%` }}>
                  <button
                    onClick={() => setSelectedLocation(location)}
                    className={`relative w-10 h-10 rounded-full shadow-lg flex items-center justify-center text-white transition-all ${
                      getLocationColor(location.type)
                    } ${selectedLocation?.id === location.id ? 'ring-4 ring-white scale-110' : ''}`}
                  >
                    {getLocationIcon(location.type)}
                    <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${getStatusColor(location.status)}`}></div>
                  </button>
                  
                  {favorites.includes(location.id) && (
                    <Star className="absolute -top-2 -left-2 w-4 h-4 text-yellow-400 fill-current" />
                  )}
                </div>
              ))}

              {/* Current Location Indicator */}
              <div 
                className="absolute transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-indigo-600 rounded-full animate-pulse"
                style={{ left: '55%', top: '45%' }}
              >
                <div className="absolute inset-0 bg-indigo-600 rounded-full animate-ping"></div>
              </div>
            </div>
          </div>

          {/* Map Legend */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center space-x-4 flex-wrap">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Health</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Academic</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Social</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Dining</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-indigo-600 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">Your Location</span>
            </div>
          </div>
        </div>

        {/* Location Details */}
        <div className="space-y-4">
          {selectedLocation ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">{selectedLocation.name}</h3>
                    <button
                      onClick={() => toggleFavorite(selectedLocation.id)}
                      className={`p-1 rounded-full transition-colors ${
                        favorites.includes(selectedLocation.id)
                          ? 'text-yellow-400 hover:text-yellow-500'
                          : 'text-gray-300 hover:text-yellow-400'
                      }`}
                    >
                      <Star className={`w-5 h-5 ${favorites.includes(selectedLocation.id) ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <p className="text-gray-600 mb-2">{selectedLocation.description}</p>
                  {selectedLocation.rating && (
                    <div className="flex items-center space-x-1 mb-2">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-sm font-medium">{selectedLocation.rating}</span>
                      <span className="text-sm text-gray-500">rating</span>
                    </div>
                  )}
                </div>
                <div className={`p-2 rounded-lg ${
                  selectedLocation.type === 'clinic' ? 'bg-red-100' :
                  selectedLocation.type === 'academic' ? 'bg-blue-100' :
                  selectedLocation.type === 'social' ? 'bg-green-100' :
                  selectedLocation.type === 'dining' ? 'bg-orange-100' :
                  selectedLocation.type === 'recreation' ? 'bg-purple-100' :
                  'bg-gray-100'
                }`}>
                  {getLocationIcon(selectedLocation.type)}
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Hours: {selectedLocation.hours}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${getStatusColor(selectedLocation.status)}`}></div>
                  <span className="text-sm font-medium capitalize">
                    {selectedLocation.status === 'open' ? 'Open Now' : 
                     selectedLocation.status === 'closed' ? 'Closed' : 'Busy'}
                  </span>
                </div>
                {selectedLocation.phone && (
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{selectedLocation.phone}</span>
                  </div>
                )}
                {selectedLocation.website && (
                  <div className="flex items-center space-x-2">
                    <Globe className="w-4 h-4 text-gray-400" />
                    <a href={`https://${selectedLocation.website}`} className="text-sm text-indigo-600 hover:text-indigo-700">
                      {selectedLocation.website}
                    </a>
                  </div>
                )}
              </div>

              {selectedLocation.services && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Services:</p>
                  <div className="space-y-1">
                    {selectedLocation.services.map((service, index) => (
                      <div key={index} className="text-sm text-gray-600">• {service}</div>
                    ))}
                  </div>
                </div>
              )}

              {selectedLocation.facilities && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Facilities:</p>
                  <div className="space-y-1">
                    {selectedLocation.facilities.map((facility, index) => (
                      <div key={index} className="text-sm text-gray-600">• {facility}</div>
                    ))}
                  </div>
                </div>
              )}

              {selectedLocation.events && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Upcoming Events:
                  </p>
                  <div className="space-y-1">
                    {selectedLocation.events.map((event, index) => (
                      <div key={index} className="text-sm text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                        {event}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex space-x-3">
                <button 
                  onClick={() => setShowCheckInModal(true)}
                  className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Check In
                </button>
                <button className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors">
                  Get Directions
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="text-center text-gray-500">
                <Map className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>Select a location on the map to view details</p>
                <p className="text-sm mt-1">Or use the search bar to find specific locations</p>
              </div>
            </div>
          )}

          {/* Quick Stats */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h4 className="font-semibold text-gray-900 mb-4">Today's Activity</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Check-ins</span>
                <span className="font-semibold">3</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Classes Attended</span>
                <span className="font-semibold">2</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Favorites</span>
                <span className="font-semibold">{favorites.length}</span>
              </div>
            </div>
          </div>

          {/* Emergency Info */}
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
              <div>
                <p className="font-medium text-red-900">Emergency Contacts</p>
                <p className="text-sm text-red-700 mt-1">Campus Security: 555-0911</p>
                <p className="text-sm text-red-700">Health Emergency: 555-0112</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Check-in Modal */}
      {showCheckInModal && selectedLocation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Check In to {selectedLocation.name}</h3>
            
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-4">
              <div className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-indigo-600" />
                <div>
                  <p className="font-medium text-indigo-900">Location Verified</p>
                  <p className="text-sm text-indigo-700">You are within check-in range</p>
                </div>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Purpose of Visit</label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                  <option>Class Attendance</option>
                  <option>Health Appointment</option>
                  <option>Study Session</option>
                  <option>Meeting</option>
                  <option>Dining</option>
                  <option>Recreation</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                  <option>Less than 30 minutes</option>
                  <option>30 minutes - 1 hour</option>
                  <option>1-2 hours</option>
                  <option>More than 2 hours</option>
                </select>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                Your check-in will be recorded on the blockchain for attendance verification.
              </p>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button 
                onClick={() => setShowCheckInModal(false)}
                className="px-4 py-2 text-gray-700 hover:text-gray-900"
              >
                Cancel
              </button>
              <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
                Confirm Check-in
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CampusMap
