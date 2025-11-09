import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchPropertyById, PublicProperty } from '../lib/api';
import Header from '../components/Header';
import Footer from '../components/Footer';
import BookingModal from '../components/BookingModal';
import MapComponent from '../components/MapComponent';
import CartModal from '../components/CartModal';
import PaymentModal from '../components/PaymentModal';
import WhatsAppModal from '../components/WhatsAppModal';
import { useBooking } from '../contexts/BookingContext';
import { useAuth } from '../contexts/AuthContext';
import { Heart, Star, ArrowLeft, Wifi, Car, Waves, Shield, Coffee, Tv, Wind, Users, Calendar, Clock, X } from 'lucide-react';

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [property, setProperty] = useState<PublicProperty | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
  const [fullscreenType, setFullscreenType] = useState<'image' | 'video'>('image');
  const [userDetails, setUserDetails] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const [reviews, setReviews] = useState<Array<{ _id?: string; rating: number; comment: string; name?: string; createdAt?: string }>>([]);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 0, comment: '', name: '' });
  
  // Build WhatsApp deep link only when property's number is provided
  const buildWhatsAppLink = () => {
    const rawNumber = property?.whatsapp_number
    if (!rawNumber) return ''
    const sanitized = String(rawNumber).replace(/\+/g, '').replace(/[^0-9]/g, '')
    const text = encodeURIComponent(`Hello, I'm interested in ${property?.title ?? ''} ${property?.location ? `at ${property.location}` : ''}.`)
    if (!sanitized) return ''
    return `https://wa.me/${sanitized}?text=${text}`
  }
  
  const { addToCart, isInCart } = useBooking();
  const { isAuthenticated, setShowAuthModal, user } = useAuth();

  const handleBack = () => {
    navigate('/');
  };

  useEffect(() => {
    if (!id) return;
    
    const load = async () => {
      try {
        const item = await fetchPropertyById(id);
        setProperty(item);
      } catch (err) {
        console.error('Error fetching property:', err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  useEffect(() => {
    if (user?.name && !reviewForm.name) {
      setReviewForm((prev) => ({ ...prev, name: user.name! }));
    }
  }, [user]);

  useEffect(() => {
    if (!id) return;
    const loadReviews = async () => {
      try {
        const res = await fetch(`/api/reviews?propertyId=${encodeURIComponent(id)}`);
        if (!res.ok) throw new Error('Failed to fetch reviews');
        const data = await res.json();
        setReviews(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error fetching reviews:', err);
      }
    };
    loadReviews();
  }, [id]);

  const submitReview = async () => {
    if (!id) return;
    if (!reviewForm.rating || !reviewForm.comment.trim()) return;
    setIsSubmittingReview(true);
    try {
      const payload: any = {
        propertyId: id,
        rating: reviewForm.rating,
        comment: reviewForm.comment.trim(),
      };
      if (isAuthenticated && user?.id) {
        payload.userId = user.id;
        if (user.name) payload.name = user.name;
      } else {
        payload.name = reviewForm.name.trim();
      }
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to submit review');
      const created = await res.json();
      setReviews((prev) => [created, ...prev]);
      setReviewForm({ rating: 0, comment: '', name: user?.name || '' });
    } catch (err) {
      console.error('Error submitting review:', err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500"></div>
        </div>
        <div className="relative z-20 bg-white"><Footer /></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center">
          <h2 className="text-2xl font-semibold mb-4">Property Not Found</h2>
          <button 
            onClick={handleBack}
            className="flex items-center gap-2 px-4 py-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition"
          >
            <ArrowLeft size={16} />
            Back to Home
          </button>
        </div>
        <div className="relative z-20 bg-white"><Footer /></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header onCartClick={() => setShowCartModal(true)} />
      
      {/* Mobile-First Main Container */}
      <main className="flex-1 max-w-[1760px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12 py-3 sm:py-6 lg:py-8 pb-20 sm:pb-8">
        {/* Mobile-Optimized Back Button */}
        <button 
          onClick={handleBack}
          className="flex items-center gap-2 mb-3 sm:mb-4 lg:mb-6 hover:underline text-sm sm:text-base touch-manipulation"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="font-medium">Back to listings</span>
        </button>
        
        {/* Mobile-First Title */}
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold mb-2 sm:mb-3 lg:mb-4 leading-tight">{property.title}</h1>
        
        {/* Mobile-Optimized Property Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 sm:mb-4 lg:mb-6 gap-2 sm:gap-0">
          <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-sm sm:text-base">
            {property.rating > 0 ? (
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 sm:w-4 sm:h-4 fill-current text-yellow-500" />
                <span className="font-medium">{property.rating.toFixed(1)}</span>
                <span className="mx-1 text-gray-400">·</span>
                <span className="underline text-gray-700">{property.total_reviews} reviews</span>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                <span className="font-medium text-gray-600">New</span>
              </div>
            )}
            <span className="mx-1 text-gray-400">·</span>
            <span className="font-medium text-gray-800">{property.location}</span>
          </div>
          
          {/* Mobile-Friendly Save Button */}
          <button 
            className="flex items-center gap-2 hover:underline text-sm sm:text-base self-start sm:self-auto touch-manipulation py-1 px-2 -mx-2 rounded-lg hover:bg-gray-50 transition-colors"
            onClick={() => setIsFavorite(!isFavorite)}
          >
            <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-gray-600'}`} />
            <span className="font-medium">{isFavorite ? 'Saved' : 'Save'}</span>
          </button>
        </div>
        
        {/* Mobile-First Image Gallery */}
        <div className="aspect-[4/3] sm:aspect-[16/10] lg:aspect-[16/9] rounded-lg sm:rounded-xl overflow-hidden mb-4 sm:mb-6 lg:mb-8 relative cursor-pointer shadow-sm"
             onClick={() => {
               setFullscreenType('image');
               setIsFullscreenOpen(true);
             }}>
          {property.images && property.images.length > 0 ? (
            <>
              <img 
                src={property.images[currentImageIndex]} 
                alt={`${property.title} - Image ${currentImageIndex + 1}`}
                className="w-full h-full object-cover"
              />
              {property.images.length > 1 && (
                <>
                  {/* Mobile-Optimized Navigation Buttons */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentImageIndex(prev => 
                        prev === 0 ? property.images!.length - 1 : prev - 1
                      );
                    }}
                    className="absolute left-2 sm:left-3 lg:left-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 sm:p-2.5 lg:p-3 shadow-lg transition-all touch-manipulation active:scale-95"
                    aria-label="Previous image"
                  >
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentImageIndex(prev => 
                        prev === property.images!.length - 1 ? 0 : prev + 1
                      );
                    }}
                    className="absolute right-2 sm:right-3 lg:right-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 sm:p-2.5 lg:p-3 shadow-lg transition-all touch-manipulation active:scale-95"
                    aria-label="Next image"
                  >
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 rotate-180" />
                  </button>
                  
                  {/* Mobile-Friendly Image Indicators */}
                  <div className="absolute bottom-3 sm:bottom-4 lg:bottom-6 left-1/2 transform -translate-x-1/2 flex gap-1.5 sm:gap-2">
                    {property.images.map((_, index) => (
                      <button
                        key={index}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentImageIndex(index);
                        }}
                        className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full transition-all touch-manipulation ${
                          index === currentImageIndex 
                            ? 'bg-white scale-110' 
                            : 'bg-white/60 hover:bg-white/80'
                        }`}
                        aria-label={`Go to image ${index + 1}`}
                      />
                    ))}
                  </div>
                  
                  {/* Image Counter for Mobile */}
                  <div className="absolute top-3 right-3 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
                    {currentImageIndex + 1} / {property.images.length}
                  </div>
                </>
              )}
            </>
          ) : (
            <img 
              src={property.image_url} 
              alt={property.title}
              className="w-full h-full object-cover"
            />
          )}
        </div>
        
        {/* Mobile-First Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Main Content - Mobile First */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Property Overview */}
            <div className="border-b border-gray-200 pb-4 sm:pb-6">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold mb-2 sm:mb-3 text-gray-900">
                {property.category} in {property.location}
              </h2>
              {(property.bedrooms || property.bathrooms || property.max_guests || property.land_dimensions) && (
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 lg:gap-4 mb-3 sm:mb-4 text-sm sm:text-base text-gray-600">
                  {property.bedrooms && (
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span>{property.bedrooms} bedroom{property.bedrooms > 1 ? 's' : ''}</span>
                    </div>
                  )}
                  {property.bathrooms && (
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 sm:w-4 sm:h-4 bg-blue-500 rounded-full"></div>
                      <span>{property.bathrooms} bathroom{property.bathrooms > 1 ? 's' : ''}</span>
                    </div>
                  )}
                  {property.max_guests && (
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span>Up to {property.max_guests} guests</span>
                    </div>
                  )}
                  {property.area_sqft && (
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 sm:w-4 sm:h-4 bg-green-500 rounded-full"></div>
                      <span>{property.area_sqft} sq ft</span>
                    </div>
                  )}
                  {property.category === 'Land' && property.land_dimensions && (
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 sm:w-4 sm:h-4 bg-orange-500 rounded-full"></div>
                      <span>Plot size: {property.land_dimensions}</span>
                    </div>
                  )}
                </div>
              )}
              {property.description && (
                <p className="text-gray-700 text-sm sm:text-base leading-relaxed">{property.description}</p>
              )}
            </div>

            {/* Mobile-Optimized Video Section */}
            {property.video_url && (
              <div className="border-b border-gray-200 pb-4 sm:pb-6">
                <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold mb-3 sm:mb-4 text-gray-900">Property Video</h2>
                <div className="aspect-video rounded-lg sm:rounded-xl overflow-hidden bg-gray-100 cursor-pointer relative shadow-sm"
                     onClick={() => {
                       setFullscreenType('video');
                       setIsFullscreenOpen(true);
                     }}>
                  {property.video_url.includes('youtube.com') || property.video_url.includes('youtu.be') ? (
                    <iframe
                      src={property.video_url.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
                      title="Property Video"
                      className="w-full h-full"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : property.video_url.includes('vimeo.com') ? (
                    <iframe
                      src={property.video_url.replace('vimeo.com/', 'player.vimeo.com/video/')}
                      title="Property Video"
                      className="w-full h-full"
                      frameBorder="0"
                      allow="autoplay; fullscreen; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={property.video_url}
                      controls
                      className="w-full h-full object-cover"
                      preload="metadata"
                      playsInline
                    >
                      Your browser does not support the video tag.
                    </video>
                  )}
                  {/* Mobile-Friendly Play Button Overlay */}
                  <div className="absolute inset-0 bg-black/10 hover:bg-black/20 transition-colors flex items-center justify-center touch-manipulation">
                    <div className="bg-white/95 hover:bg-white rounded-full p-3 sm:p-4 shadow-lg transition-all active:scale-95">
                      <div className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center">
                        <div className="w-0 h-0 border-l-[8px] sm:border-l-[12px] border-l-gray-800 border-y-[6px] sm:border-y-[8px] border-y-transparent ml-1"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Mobile-Optimized Amenities Section */}
            {property.amenities && property.amenities.length > 0 && (
              <div className="border-b border-gray-200 pb-4 sm:pb-6">
                <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold mb-3 sm:mb-4 text-gray-900">
                  {(() => {
                    const s = (property.section || property.category || '').toLowerCase()
                    if (s.includes('boat')) return 'What this boat offers'
                    if (s.includes('car')) return 'What this car offers'
                    if (s.includes('beach')) return 'What this beach house offers'
                    if (s.includes('building')) return 'What this property offers'
                    if (s.includes('furniture')) return 'Features'
                    return 'What this place offers'
                  })()}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {property.amenities.map((amenity, index) => {
                    const getAmenityIcon = (amenity: string) => {
                      const lowerAmenity = amenity.toLowerCase();
                      if (lowerAmenity.includes('wifi') || lowerAmenity.includes('internet')) return <Wifi className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />;
                      if (lowerAmenity.includes('parking') || lowerAmenity.includes('garage')) return <Car className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />;
                      if (lowerAmenity.includes('pool') || lowerAmenity.includes('swimming')) return <Waves className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />;
                      if (lowerAmenity.includes('security') || lowerAmenity.includes('safe')) return <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />;
                      if (lowerAmenity.includes('coffee') || lowerAmenity.includes('kitchen')) return <Coffee className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" />;
                      if (lowerAmenity.includes('tv') || lowerAmenity.includes('television')) return <Tv className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />;
                      if (lowerAmenity.includes('air') || lowerAmenity.includes('ac') || lowerAmenity.includes('conditioning')) return <Wind className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-600" />;
                      return <div className="w-4 h-4 sm:w-5 sm:h-5 bg-gray-400 rounded-full"></div>;
                    };

                    return (
                      <div key={index} className="flex items-center gap-3 sm:gap-4 p-2 sm:p-3 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center flex-shrink-0 bg-gray-50 rounded-full">
                          {getAmenityIcon(amenity)}
                        </div>
                        <span className="text-sm sm:text-base text-gray-800 font-medium">{amenity}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Host Information Section */}
            {(property.host_name || property.host_avatar || property.host_response_time || property.host_response_rate) && (
              <div className="border-b pb-4 sm:pb-6 mb-4 sm:mb-6">
                <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Meet us</h2>
                <div className="flex items-start gap-4">
                  {(property.host_avatar || property.host_name) && (
                    <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                      {property.host_avatar ? (
                        <img 
                          src={property.host_avatar} 
                          alt={property.host_name || ''} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        property.host_name && (
                          <div className="w-full h-full bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center text-white font-semibold text-lg sm:text-xl">
                            {property.host_name[0].toUpperCase()}
                          </div>
                        )
                      )}
                    </div>
                  )}
                  <div className="flex-1">
                    {property.host_name && (
                      <h3 className="font-semibold text-base sm:text-lg mb-1">{property.host_name}</h3>
                    )}
                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-600 mb-2">
                      {property.host_response_time && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>Responds {property.host_response_time}</span>
                        </div>
                      )}
                      {typeof property.host_response_rate !== 'undefined' && property.host_response_rate !== null && (
                        <div className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          <span>{property.host_response_rate}% response rate</span>
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-gray-700">
                      To book or buy, tap on the Book or Buy button below. You will be directed to our line to negotiate and also fix a date to come for inspection.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* House Rules Section */}
            {property.house_rules && property.house_rules.length > 0 && (
              <div className="border-b pb-4 sm:pb-6 mb-4 sm:mb-6">
                <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">House rules</h2>
                <div className="space-y-2">
                  {property.house_rules.map((rule, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-sm sm:text-base text-gray-700">{rule}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Check-in/Check-out and Policies */}
            {(property.check_in_time || property.check_out_time || property.cancellation_policy || property.instant_book) && (
              <div className="border-b pb-4 sm:pb-6 mb-4 sm:mb-6">
                <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Important information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(property.check_in_time || property.check_out_time) && (
                    <div>
                      <h3 className="font-medium mb-2 flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Check-in / Check-out
                      </h3>
                      <div className="text-sm text-gray-600 space-y-1">
                        {property.check_in_time && (<p>Check-in: {property.check_in_time}</p>)}
                        {property.check_out_time && (<p>Check-out: {property.check_out_time}</p>)}
                      </div>
                    </div>
                  )}
                  {property.cancellation_policy && (
                    <div>
                      <h3 className="font-medium mb-2">Cancellation policy</h3>
                      <p className="text-sm text-gray-600">{property.cancellation_policy}</p>
                    </div>
                  )}
                </div>
                {property.instant_book && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium text-green-800">Instant Book available</span>
                    </div>
                    <p className="text-xs text-green-700 mt-1">You can book this property instantly without waiting for host approval.</p>
                  </div>
                )}
              </div>
            )}

            {/* Location & Map Section */}
            <div className="border-b pb-4 sm:pb-6 mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Where you'll be</h2>
              <div className="mb-4">
                <p className="text-gray-700 text-sm sm:text-base mb-3">{property.location}</p>
                <MapComponent 
                  address={property.location}
                  latitude={property.latitude}
                  longitude={property.longitude}
                  readOnly={true}
                />
              </div>
            </div>

            {/* Reviews Section */}
            <div className="border-b pb-4 sm:pb-6 mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Reviews</h2>
              {reviews.length > 0 ? (
                <div className="space-y-4 sm:space-y-5 mb-4">
                  {reviews.map((rv) => (
                    <div key={rv._id || Math.random()} className="border rounded-lg p-3 sm:p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={`w-4 h-4 ${i < rv.rating ? 'fill-current text-yellow-500' : 'text-gray-300'}`} />
                            ))}
                          </div>
                          <span className="text-sm text-gray-600">{rv.name || 'Anonymous'}</span>
                        </div>
                        {rv.createdAt && (
                          <span className="text-xs text-gray-500">{new Date(rv.createdAt).toLocaleDateString()}</span>
                        )}
                      </div>
                      <p className="text-sm sm:text-base text-gray-700">{rv.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-600 mb-4">No reviews yet. Be the first to review.</p>
              )}

              <div className="border rounded-lg p-3 sm:p-4">
                <h3 className="font-medium mb-2">Write a review</h3>
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-gray-700">Rating</span>
                    <div className="mt-1 flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setReviewForm((prev) => ({ ...prev, rating: i + 1 }))}
                          className="focus:outline-none"
                          title={`${i + 1} star${i === 0 ? '' : 's'}`}
                        >
                          <Star className={`w-5 h-5 ${i < reviewForm.rating ? 'fill-current text-yellow-500' : 'text-gray-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {!isAuthenticated && (
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Your name</label>
                      <input
                        type="text"
                        value={reviewForm.name}
                        onChange={(e) => setReviewForm((prev) => ({ ...prev, name: e.target.value }))}
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                        placeholder="Enter your name"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm sm:text-base text-gray-700 mb-2">Comment</label>
                    <textarea
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm((prev) => ({ ...prev, comment: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm sm:text-base min-h-[100px] sm:min-h-[90px] focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      placeholder="Share your experience"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                      type="button"
                      onClick={submitReview}
                      disabled={isSubmittingReview || !reviewForm.rating || !reviewForm.comment.trim() || (!isAuthenticated && !reviewForm.name.trim())}
                      className={`px-4 py-3 sm:py-2 rounded-lg text-sm sm:text-base font-medium text-white transition-colors touch-manipulation ${isSubmittingReview ? 'bg-gray-400' : 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800'} disabled:opacity-60`}
                    >
                      {isSubmittingReview ? 'Submitting…' : 'Submit Review'}
                    </button>
                    {!isAuthenticated && (
                      <button
                        type="button"
                        onClick={() => setShowAuthModal(true)}
                        className="text-sm sm:text-base underline text-blue-600 hover:text-blue-800 py-2 sm:py-0 touch-manipulation"
                      >
                        Log in for a verified review
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-1">
            <div className="border border-gray-200 rounded-xl p-4 sm:p-6 shadow-lg bg-white lg:sticky lg:top-24">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-2">
                {(property.display_price != null || property.price_per_night != null) && (
                  <div>
                    <span className="text-xl sm:text-2xl font-bold text-gray-900">₦{Number(property.display_price ?? (property.price_per_night as number)).toLocaleString()}</span>
                    {property.display_price_label && (
                      <span className="text-gray-600 text-sm sm:text-base ml-1"> {property.display_price_label}</span>
                    )}
                  </div>
                )}
                <div className="flex items-center gap-2 flex-wrap">
                  {property.rating > 0 && (
                    <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-full">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">{property.rating.toFixed(1)}</span>
                    </div>
                  )}
                  {property.total_reviews > 0 && (
                    <span className="text-xs sm:text-sm text-gray-500">({property.total_reviews} reviews)</span>
                  )}
                  {property.instant_book && (
                    <div className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                      Instant Book
                    </div>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-0 mb-4 border border-gray-300 rounded-lg overflow-hidden">
                <div className="border-r border-gray-300 p-3 cursor-pointer hover:bg-gray-50 active:bg-gray-100 transition-colors touch-manipulation" onClick={() => setShowBookingModal(true)}>
                  <div className="text-xs font-semibold text-gray-700 uppercase tracking-wide">CHECK-IN</div>
                  <div className="text-sm sm:text-base text-gray-900 mt-1">Add date</div>
                </div>
                <div className="p-3 cursor-pointer hover:bg-gray-50 active:bg-gray-100 transition-colors touch-manipulation" onClick={() => setShowBookingModal(true)}>
                  <div className="text-xs font-semibold text-gray-700 uppercase tracking-wide">CHECKOUT</div>
                  <div className="text-sm sm:text-base text-gray-900 mt-1">Add date</div>
                </div>
                <div className="border-t border-gray-300 p-3 col-span-2 cursor-pointer hover:bg-gray-50 active:bg-gray-100 transition-colors touch-manipulation" onClick={() => setShowBookingModal(true)}>
                  <div className="text-xs font-semibold text-gray-700 uppercase tracking-wide">GUESTS</div>
                  <div className="text-sm sm:text-base text-gray-900 mt-1">1 guest</div>
                </div>
              </div>
              
              <div className="space-y-3 mb-4">
                {/* Book Button - Opens booking modal for date selection */}
                <button 
                  onClick={() => setShowBookingModal(true)}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3.5 sm:py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 active:from-blue-800 active:to-blue-900 transition-all duration-200 text-base shadow-md hover:shadow-lg touch-manipulation"
                >
                  Reserve Now
                </button>
                
                {/* Contact Seller button - opens WhatsApp with property's number */}
                <a
                  href={buildWhatsAppLink() || '#'}
                  target={buildWhatsAppLink() ? '_blank' : undefined}
                  rel={buildWhatsAppLink() ? 'noopener noreferrer' : undefined}
                  className={`w-full inline-block text-center py-3.5 sm:py-3 rounded-lg font-semibold transition-all duration-200 text-base shadow-md touch-manipulation ${buildWhatsAppLink() ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 active:from-emerald-800 active:to-emerald-900 text-white hover:shadow-lg' : 'bg-gray-300 text-gray-600 cursor-not-allowed'}`}
                  title={buildWhatsAppLink() ? 'Contact Seller on WhatsApp' : 'WhatsApp number not provided'}
                >
                  Contact Seller
                </a>
                
                {/* Add to Cart Button - Adds to cart and shows cart modal */}
                {!isInCart(id || '') && (
                  <button 
                    onClick={() => {
                      if (!isAuthenticated) {
                        setShowAuthModal(true);
                        return;
                      }
                      addToCart({
                        id: id || '',
                        title: property.title,
                        price: property.display_price ?? property.price_per_night,
                        image: property.image_url,
                        location: property.location
                      });
                      setShowCartModal(true);
                    }}
                    className="w-full border-2 border-gray-300 text-gray-700 py-3.5 sm:py-3 rounded-lg font-semibold hover:bg-gray-50 hover:border-gray-400 active:bg-gray-100 transition-all duration-200 text-base shadow-sm hover:shadow-md touch-manipulation"
                  >
                    Add to Cart
                  </button>
                )}
                
                {/* Show cart button if item is already in cart */}
                {isInCart(id || '') && (
                  <button 
                    onClick={() => setShowCartModal(true)}
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3.5 sm:py-3 rounded-lg font-semibold hover:from-green-700 hover:to-green-800 active:from-green-800 active:to-green-900 transition-all duration-200 text-base shadow-md hover:shadow-lg touch-manipulation"
                  >
                    View Cart
                  </button>
                )}
              </div>
              
              <div className="mt-4 text-center">
                <p className="text-gray-500 text-sm font-medium">You won't be charged yet</p>
              </div>

              {/* Professional Disclaimers near contact seller */}
              <div className="mt-4 p-3 bg-gray-50 rounded-lg space-y-2">
                <p className="text-sm text-gray-700 leading-relaxed">
                  Before messaging, ensure you are verified and comfortable with the payment amount. Keep clear evidence of every transaction to prevent fraud.
                </p>
                <p className="text-sm font-semibold text-red-600 leading-relaxed">
                  Any form of fraud when messaging the seller will not be accounted for by LUCA HOMES.
                </p>
              </div>
              
              {((property.display_price != null || property.price_per_night != null) && property.display_price_label) && (
                <div className="mt-6 space-y-4">
                  <h4 className="font-semibold text-gray-900 text-base">Price breakdown</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <div className="text-gray-700">
                        {(() => {
                          const label = property.display_price_label!;
                          const count = label === 'full' ? 1 : 5;
                          const unit = label === 'day' ? 'days' : label === 'night' ? 'nights' : 'total';
                          const unitPrice = Number(property.display_price ?? (property.price_per_night as number));
                          const priceStr = unitPrice.toLocaleString();
                          return label === 'full'
                            ? `₦${priceStr} total`
                            : `₦${priceStr} x ${count} ${unit}`;
                        })()}
                      </div>
                      <div className="font-medium">
                        {(() => {
                          const label = property.display_price_label!;
                          const count = label === 'full' ? 1 : 5;
                          const unitPrice = Number(property.display_price ?? (property.price_per_night as number));
                          return `₦${Number(unitPrice * count).toLocaleString()}`;
                        })()}
                      </div>
                    </div>
                    {property.cleaning_fee && (
                      <div className="flex items-center justify-between text-sm">
                        <div className="text-gray-700">Cleaning fee</div>
                        <div className="font-medium">₦{Number(property.cleaning_fee).toLocaleString()}</div>
                      </div>
                    )}
                    {property.service_fee && (
                      <div className="flex items-center justify-between text-sm">
                        <div className="text-gray-700">Service fee</div>
                        <div className="font-medium">₦{Number(property.service_fee).toLocaleString()}</div>
                      </div>
                    )}
                    <div className="pt-3 border-t border-gray-200 flex items-center justify-between">
                      <div className="font-semibold text-gray-900">Total before taxes</div>
                      <div className="font-bold text-lg text-gray-900">
                        {(() => {
                          const label = property.display_price_label!;
                          const count = label === 'full' ? 1 : 5;
                          const unitPrice = Number(property.display_price ?? (property.price_per_night as number));
                          const cleaning = property.cleaning_fee ? Number(property.cleaning_fee) : 0;
                          const service = property.service_fee ? Number(property.service_fee) : 0;
                          return `₦${Number(unitPrice * count + cleaning + service).toLocaleString()}`;
                        })()}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      
      {/* Modals */}
      {showBookingModal && (
        <BookingModal
          property={property}
          onClose={() => setShowBookingModal(false)}
          onCartClick={() => {
            setShowBookingModal(false);
            setShowCartModal(true);
          }}
        />
      )}
      
      {showCartModal && (
        <CartModal
          isOpen={showCartModal}
          onClose={() => setShowCartModal(false)}
          onCheckout={() => {
            setShowCartModal(false);
            setShowPaymentModal(true);
          }}
        />
      )}
      
      {showPaymentModal && (
        <PaymentModal
          onClose={() => setShowPaymentModal(false)}
          onSuccess={() => {
            setShowPaymentModal(false);
            // Could show success message or redirect
          }}
        />
      )}

      {showWhatsAppModal && (
        <WhatsAppModal
          isOpen={showWhatsAppModal}
          onClose={() => setShowWhatsAppModal(false)}
          property={property}
          userDetails={userDetails}
          setUserDetails={setUserDetails}
        />
      )}
      
      {/* Fullscreen Media Modal */}
      {isFullscreenOpen && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
          <button
            onClick={() => setIsFullscreenOpen(false)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
          >
            <X className="w-8 h-8" />
          </button>
          
          {fullscreenType === 'image' ? (
            <div className="relative max-w-full max-h-full">
              {property.images && property.images.length > 0 ? (
                <>
                  <img 
                    src={property.images[currentImageIndex]} 
                    alt={`${property.title} - Image ${currentImageIndex + 1}`}
                    className="max-w-full max-h-full object-cover"
                  />
                  {property.images.length > 1 && (
                    <>
                      <button
                        onClick={() => setCurrentImageIndex(prev => 
                          prev === 0 ? property.images!.length - 1 : prev - 1
                        )}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white rounded-full p-3 transition"
                      >
                        <span className="text-xl">←</span>
                      </button>
                      <button
                        onClick={() => setCurrentImageIndex(prev => 
                          prev === property.images!.length - 1 ? 0 : prev + 1
                        )}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white rounded-full p-3 transition"
                      >
                        <span className="text-xl">→</span>
                      </button>
                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                        {property.images.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setCurrentImageIndex(index)}
                            className={`w-3 h-3 rounded-full transition ${
                              index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <img 
                  src={property.image_url} 
                  alt={property.title}
                  className="max-w-full max-h-full object-cover"
                />
              )}
            </div>
          ) : (
            <div className="relative w-full max-w-6xl aspect-video">
              {property.video_url && (
                <>
                  {property.video_url.includes('youtube.com') || property.video_url.includes('youtu.be') ? (
                    <iframe
                      src={property.video_url.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
                      title="Property Video"
                      className="w-full h-full rounded-lg"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : property.video_url.includes('vimeo.com') ? (
                    <iframe
                      src={property.video_url.replace('vimeo.com/', 'player.vimeo.com/video/')}
                      title="Property Video"
                      className="w-full h-full rounded-lg"
                      frameBorder="0"
                      allow="autoplay; fullscreen; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={property.video_url}
                      controls
                      autoPlay
                      className="w-full h-full object-cover rounded-lg"
                    >
                      Your browser does not support the video tag.
                    </video>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}
      
      {/* Sticky Mobile Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg px-4 py-3 sm:hidden">
        <div className="max-w-[1760px] mx-auto flex items-center gap-3">
          <button
            onClick={() => setShowBookingModal(true)}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Book
          </button>
          <a
            href={buildWhatsAppLink() || '#'}
            target={buildWhatsAppLink() ? '_blank' : undefined}
            rel={buildWhatsAppLink() ? 'noopener noreferrer' : undefined}
            className={`flex-1 inline-block text-center py-3 rounded-lg font-semibold transition ${buildWhatsAppLink() ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-gray-300 text-gray-600 cursor-not-allowed'}`}
            title={buildWhatsAppLink() ? 'Contact Seller on WhatsApp' : 'WhatsApp number not provided'}
          >
            WhatsApp
          </a>
        </div>
      </div>

      <Footer />
    </div>
  );
}