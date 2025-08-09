import React, { useEffect, useState, useRef } from 'react';
import { View, Text, FlatList, ActivityIndicator, Alert, ScrollView, TouchableOpacity, Image, Dimensions, StatusBar, Animated, PanResponder, TextInput as RNTextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../api';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { Colors } from '../design/colors';
import { Typography } from '../design/typography';
import { Spacing } from '../design/spacing';
import { HIG } from '../design';
import { Button } from '../components/Button';
import { TextInput } from '../components/TextInput';
import { tw } from '../tw';

const { width: screenWidth } = Dimensions.get('window');

type Item = { 
  id: string; 
  title: string; 
  description: string; 
  price: number;
  conditionType: 'NEW' | 'PRELOVED';
  images: string[];
  createdAt: string;
  user: { id: string; name: string };
  category?: string;
  sizes?: string[];
  rating?: number;
  reviewCount?: number;
};

type Comment = { id: string; content: string; author: { id: string; name: string } };

type RouteParams = { ItemDetail: { id: string } };

export default function ItemDetailScreen() {
  const route = useRoute<RouteProp<RouteParams, 'ItemDetail'>>();
  const navigation = useNavigation<any>();
  const { id } = route.params;
  const [item, setItem] = useState<Item | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showDetails, setShowDetails] = useState(false);
  
  // Bottom sheet animation
  const screenHeight = Dimensions.get('window').height;
  const bottomSheetHeight = screenHeight * 0.7; // 70% of screen height
  const translateY = useRef(new Animated.Value(bottomSheetHeight - 200)).current; // Start with 200px visible
  const [isExpanded, setIsExpanded] = useState(false);

  // Pan responder for swipe gestures
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dy) > 10;
      },
      onPanResponderMove: (evt, gestureState) => {
        if (!isExpanded && gestureState.dy < 0) {
          // Swiping up when collapsed
          translateY.setValue(Math.max(0, bottomSheetHeight - 200 + gestureState.dy));
        } else if (isExpanded && gestureState.dy > 0) {
          // Swiping down when expanded
          translateY.setValue(Math.min(bottomSheetHeight - 200, gestureState.dy));
        }
      },
      onPanResponderRelease: (evt, gestureState) => {
        if (!isExpanded && gestureState.dy < -50) {
          // Expand if swiped up significantly
          expandBottomSheet();
        } else if (isExpanded && gestureState.dy > 50) {
          // Collapse if swiped down significantly
          collapseBottomSheet();
        } else {
          // Snap back to current state
          isExpanded ? expandBottomSheet() : collapseBottomSheet();
        }
      },
    })
  ).current;

  const expandBottomSheet = () => {
    setIsExpanded(true);
    Animated.spring(translateY, {
      toValue: 0,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const collapseBottomSheet = () => {
    setIsExpanded(false);
    Animated.spring(translateY, {
      toValue: bottomSheetHeight - 200,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const load = async () => {
    try {
      const [i, c] = await Promise.all([
        api.get(`/items/${id}`),
        api.get(`/items/${id}/comments`),
      ]);
      setItem(i.data);
      setComments(c.data);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const submitComment = async () => {
    if (!content.trim()) return;
    
    setIsSubmittingComment(true);
    try {
      await api.post(`/items/${id}/comments`, { content: content.trim() });
      setContent('');
      load();
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || e.message);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={HIG.containers.screen}>
        <View style={tw`flex-1 justify-center items-center`}>
          <ActivityIndicator size="large" color={Colors.systemBlue} />
          <Text style={[HIG.text.secondary, tw`mt-4`]}>Loading item details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!item) {
    return (
      <SafeAreaView style={HIG.containers.screen}>
        <View style={tw`flex-1 justify-center items-center p-8`}>
          <Ionicons name="alert-circle-outline" size={64} color={Colors.systemGray} />
          <Text style={[HIG.text.title, tw`text-center mt-4 mb-2`]}>Item Not Found</Text>
          <Text style={[HIG.text.secondary, tw`text-center`]}>
            This item may have been removed or doesn't exist.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const conditionColor = item.conditionType === 'NEW' ? Colors.trading.new : Colors.trading.preloved;
  const conditionIcon = item.conditionType === 'NEW' ? 'sparkles' : 'heart';
  const hasImages = item.images && item.images.length > 0;
  const currentImage = hasImages ? item.images[currentImageIndex] : null;
  
  // Mock data for demo purposes
  const mockSizes = ['M', 'L', 'XL', 'XXL'];
  const mockColors = [
    { name: 'Grey', color: '#8B7355' },
    { name: 'Purple', color: '#6B5B95' },
    { name: 'Green', color: '#88B04B' },
    { name: 'Brown', color: '#A0522D' },
    { name: 'Orange', color: '#FF6B35' },
  ];
  const mockRating = 4.8;
  const mockReviewCount = 256;

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? 'star' : 'star-outline'}
          size={16}
          color={Colors.systemYellow}
        />
      );
    }
    return stars;
  };

  const adjustQuantity = (delta: number) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= 10) {
      setQuantity(newQuantity);
    }
  };

  const handleAddComment = async () => {
    if (!content.trim()) return;
    
    setIsSubmittingComment(true);
    try {
      const response = await api.post(`/items/${id}/comments`, {
        content: content.trim(),
      });
      
      setComments([response.data, ...comments]);
      setContent('');
      Alert.alert('Success', 'Comment added successfully!');
    } catch (error) {
      console.error('Error adding comment:', error);
      Alert.alert('Error', 'Failed to add comment. Please try again.');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      <View style={tw`flex-1 bg-black`}>
        {/* Full Screen Image */}
        <View style={{ position: 'relative', flex: 1 }}>
          {currentImage ? (
            <Image
              source={{ uri: currentImage }}
              style={{
                width: screenWidth,
                height: '100%',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: Colors.systemGray6,
              }}
              resizeMode="cover"
            />
          ) : (
            <View style={[
              {
                width: screenWidth,
                height: '100%',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: Colors.systemGray6,
              },
              tw`items-center justify-center`
            ]}>
              <Ionicons name="image-outline" size={64} color={Colors.systemGray3} />
              <Text style={[Typography.body, { color: Colors.systemGray3, marginTop: 8 }]}>
                No Photo Available
              </Text>
            </View>
          )}

        {/* Top Navigation */}
        <SafeAreaView style={tw`absolute top-0 left-0 right-0`}>
          <View style={tw`flex-row items-center justify-between p-4`}>
            <TouchableOpacity
              style={[
                tw`w-10 h-10 rounded-full items-center justify-center`,
                { backgroundColor: 'rgba(255,255,255,0.9)' }
              ]}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-back" size={20} color={Colors.label} />
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                tw`w-10 h-10 rounded-full items-center justify-center`,
                { backgroundColor: 'rgba(255,255,255,0.9)' }
              ]}
              activeOpacity={0.8}
            >
              <Ionicons name="ellipsis-vertical" size={20} color={Colors.label} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        {/* Color Selection - Right Side */}
        <View style={[tw`absolute right-4 gap-3`, { top: '50%', transform: [{ translateY: -60 }] }]}>
          {mockColors.map((colorOption, index) => (
            <TouchableOpacity
              key={index}
              style={[
                tw`w-8 h-8 rounded-full border-2`,
                {
                  backgroundColor: colorOption.color,
                  borderColor: selectedColor === colorOption.name 
                    ? Colors.systemBackground 
                    : 'rgba(255,255,255,0.5)',
                  borderWidth: selectedColor === colorOption.name ? 3 : 2,
                }
              ]}
              onPress={() => setSelectedColor(colorOption.name)}
              activeOpacity={0.8}
            />
          ))}
        </View>

        </View>

        {/* Swipeable Bottom Sheet */}
        <Animated.View 
          style={[
            {
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: bottomSheetHeight,
              backgroundColor: 'rgba(0,0,0,0.9)',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              transform: [{ translateY }],
            }
          ]}
        >
          {/* Swipe Handle Area - Only this area handles swipe gestures */}
          <View 
            style={[
              tw`px-6 pt-4 pb-2`,
              { borderTopLeftRadius: 24, borderTopRightRadius: 24 }
            ]}
            {...panResponder.panHandlers}
          >
            {/* Drag Handle */}
            <View style={[
              tw`w-12 h-1 rounded-full self-center mb-4`,
              { backgroundColor: 'rgba(255,255,255,0.3)' }
            ]} />

            {/* Header Row */}
            <View style={tw`flex-row items-center justify-between`}>
              {/* Collections Label */}
              <Text style={[
                Typography.caption1,
                { color: '#FF6B35', fontWeight: Typography.weights.medium }
              ]}>
                Collections
              </Text>
              
              {/* Favorite Heart */}
              <TouchableOpacity
                style={[
                  tw`w-10 h-10 rounded-full items-center justify-center`,
                  { backgroundColor: 'rgba(255,255,255,0.1)' }
                ]}
                onPress={() => setIsFavorite(!isFavorite)}
                activeOpacity={0.8}
              >
                <Ionicons 
                  name={isFavorite ? 'heart' : 'heart-outline'} 
                  size={20} 
                  color={isFavorite ? Colors.systemRed : Colors.systemBackground} 
                />
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Scrollable Content - No swipe handlers here */}
          <ScrollView 
            style={[tw`flex-1`, { paddingHorizontal: 24 }]}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40 }}
          >
            {/* Product Title */}
            <Text style={[
              Typography.title2,
              { color: Colors.systemBackground, fontWeight: Typography.weights.bold, marginBottom: 8 }
            ]}>
              {item.title}
            </Text>
            
            {/* Rating */}
            <View style={tw`flex-row items-center mb-6`}>
              <View style={tw`flex-row mr-2`}>
                {renderStars(Math.floor(mockRating))}
              </View>
              <Text style={[
                Typography.subheadline,
                { color: Colors.systemBackground }
              ]}>
                ({mockReviewCount} Reviews)
              </Text>
            </View>
            
            {/* Size Selection */}
            <Text style={[
              Typography.headline,
              { color: Colors.systemBackground, fontWeight: Typography.weights.semibold, marginBottom: 12 }
            ]}>
              Select Size
            </Text>
            <View style={tw`flex-row gap-3 mb-6`}>
              {mockSizes.map((size) => (
                <TouchableOpacity
                  key={size}
                  style={[
                    tw`px-4 py-2 rounded-full border`,
                    {
                      borderColor: selectedSize === size 
                        ? '#FF6B35' 
                        : 'rgba(255,255,255,0.3)',
                      backgroundColor: selectedSize === size 
                        ? '#FF6B35' 
                        : 'transparent',
                    }
                  ]}
                  onPress={() => setSelectedSize(size)}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    Typography.subheadline,
                    {
                      color: selectedSize === size 
                        ? Colors.systemBackground 
                        : 'rgba(255,255,255,0.8)',
                      fontWeight: selectedSize === size 
                        ? Typography.weights.semibold 
                        : Typography.weights.regular,
                    }
                  ]}>
                    {size}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Description */}
            {item.description && (
              <View style={tw`mb-6`}>
                <Text style={[
                  Typography.headline,
                  { color: Colors.systemBackground, fontWeight: Typography.weights.semibold, marginBottom: 8 }
                ]}>
                  Description
                </Text>
                <Text style={[
                  Typography.body,
                  { color: 'rgba(255,255,255,0.8)', lineHeight: 22 }
                ]}>
                  {item.description}
                </Text>
              </View>
            )}

            {/* Seller Info */}
            <View style={[tw`p-4 rounded-xl mb-6`, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
              <View style={tw`flex-row items-center`}>
                <View style={[
                  tw`w-12 h-12 rounded-full items-center justify-center mr-3`,
                  { backgroundColor: '#FF6B35' }
                ]}>
                  <Ionicons name="person" size={24} color={Colors.systemBackground} />
                </View>
                <View style={tw`flex-1`}>
                  <Text style={[
                    Typography.headline,
                    { color: Colors.systemBackground, fontWeight: Typography.weights.semibold }
                  ]}>
                    {item.user?.name || 'Nahil Shoes'}
                  </Text>
                  <Text style={[
                    Typography.caption1,
                    { color: 'rgba(255,255,255,0.6)' }
                  ]}>
                    Seller
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    tw`px-4 py-2 rounded-full`,
                    { backgroundColor: '#FF6B35' }
                  ]}
                  activeOpacity={0.8}
                >
                  <Text style={[
                    Typography.subheadline,
                    { color: Colors.systemBackground, fontWeight: Typography.weights.medium }
                  ]}>
                    Message
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Comments Section */}
            <View style={tw`mb-6`}>
              <Text style={[
                Typography.headline,
                { color: Colors.systemBackground, fontWeight: Typography.weights.semibold, marginBottom: 12 }
              ]}>
                Comments ({comments.length})
              </Text>

              {/* Add Comment */}
              <View style={[tw`p-4 rounded-xl mb-4`, { backgroundColor: 'rgba(255,255,255,0.05)' }]}>
                <RNTextInput
                  style={[
                    Typography.body,
                    tw`p-3 rounded-lg mb-3`,
                    {
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      color: Colors.systemBackground,
                      borderColor: 'rgba(255,255,255,0.2)',
                      borderWidth: 1,
                      minHeight: 80,
                      textAlignVertical: 'top',
                    }
                  ]}
                  placeholder="Write a comment..."
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={content}
                  onChangeText={setContent}
                  multiline
                  numberOfLines={3}
                />
                <TouchableOpacity
                  style={[
                    tw`py-2 px-4 rounded-lg self-end`,
                    {
                      backgroundColor: content.trim() ? '#FF6B35' : 'rgba(255,255,255,0.1)',
                    }
                  ]}
                  onPress={handleAddComment}
                  disabled={isSubmittingComment || !content.trim()}
                  activeOpacity={0.8}
                >
                  {isSubmittingComment ? (
                    <ActivityIndicator size="small" color={Colors.systemBackground} />
                  ) : (
                    <Text style={[
                      Typography.subheadline,
                      {
                        color: content.trim() ? Colors.systemBackground : 'rgba(255,255,255,0.5)',
                        fontWeight: Typography.weights.medium,
                      }
                    ]}>
                      Post
                    </Text>
                  )}
                </TouchableOpacity>
              </View>

              {/* Comments List */}
              {comments.length > 0 ? (
                <View style={tw`gap-3`}>
                  {comments.slice(0, 3).map((comment) => (
                    <View 
                      key={comment.id} 
                      style={[tw`p-3 rounded-lg`, { backgroundColor: 'rgba(255,255,255,0.05)' }]}
                    >
                      <View style={tw`flex-row items-center mb-2`}>
                        <View style={[
                          tw`w-8 h-8 rounded-full items-center justify-center mr-3`,
                          { backgroundColor: '#FF6B35' }
                        ]}>
                          <Text style={[
                            Typography.caption1,
                            { color: Colors.systemBackground, fontWeight: Typography.weights.semibold }
                          ]}>
                            {comment.author.name.charAt(0).toUpperCase()}
                          </Text>
                        </View>
                        <Text style={[
                          Typography.subheadline,
                          { color: Colors.systemBackground, fontWeight: Typography.weights.medium }
                        ]}>
                          {comment.author.name}
                        </Text>
                      </View>
                      <Text style={[
                        Typography.body,
                        { color: 'rgba(255,255,255,0.8)', lineHeight: 20 }
                      ]}>
                        {comment.content}
                      </Text>
                    </View>
                  ))}
                  
                  {comments.length > 3 && (
                    <TouchableOpacity
                      style={tw`py-2`}
                      activeOpacity={0.7}
                    >
                      <Text style={[
                        Typography.subheadline,
                        { color: '#FF6B35', fontWeight: Typography.weights.medium, textAlign: 'center' }
                      ]}>
                        View all {comments.length} comments
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <View style={[tw`p-6 rounded-lg items-center`, { backgroundColor: 'rgba(255,255,255,0.05)' }]}>
                  <Ionicons name="chatbubble-outline" size={32} color="rgba(255,255,255,0.3)" />
                  <Text style={[
                    Typography.body,
                    { color: 'rgba(255,255,255,0.5)', textAlign: 'center', marginTop: 8 }
                  ]}>
                    No comments yet. Be the first to share your thoughts!
                  </Text>
                </View>
              )}
            </View>
            
            {/* Price and Quantity */}
            <View style={tw`flex-row items-center justify-between mb-6`}>
              <View>
                <Text style={[
                  Typography.title1,
                  { color: '#FF6B35', fontWeight: Typography.weights.bold }
                ]}>
                  ${(item.price * quantity).toFixed(2)}
                </Text>
                <View style={[
                  tw`px-2 py-1 rounded mt-1`,
                  { backgroundColor: '#FF6B35' }
                ]}>
                  <Text style={[
                    Typography.caption2,
                    { color: Colors.systemBackground, fontWeight: Typography.weights.semibold }
                  ]}>
                    {item.conditionType}
                  </Text>
                </View>
              </View>

              {/* Quantity Selector */}
              <View style={tw`flex-row items-center`}>
                <Text style={[
                  Typography.subheadline,
                  { color: Colors.systemBackground, marginRight: 12, fontWeight: Typography.weights.medium }
                ]}>
                  Qty
                </Text>
                <TouchableOpacity
                  style={[
                    tw`w-10 h-10 rounded-full items-center justify-center border`,
                    { 
                      borderColor: 'rgba(255,255,255,0.3)', 
                      backgroundColor: quantity <= 1 ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.2)' 
                    }
                  ]}
                  onPress={() => adjustQuantity(-1)}
                  disabled={quantity <= 1}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name="remove" 
                    size={18} 
                    color={quantity <= 1 ? 'rgba(255,255,255,0.4)' : Colors.systemBackground} 
                  />
                </TouchableOpacity>
                
                <Text style={[
                  Typography.title3,
                  tw`mx-4`,
                  { color: Colors.systemBackground, fontWeight: Typography.weights.semibold, minWidth: 32, textAlign: 'center' }
                ]}>
                  {quantity}
                </Text>
                
                <TouchableOpacity
                  style={[
                    tw`w-10 h-10 rounded-full items-center justify-center`,
                    { backgroundColor: '#FF6B35' }
                  ]}
                  onPress={() => adjustQuantity(1)}
                  disabled={quantity >= 10}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name="add" 
                    size={18} 
                    color={Colors.systemBackground} 
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Add to Cart Button */}
            <TouchableOpacity
              style={[
                tw`w-full py-4 rounded-2xl items-center justify-center mb-4`,
                { backgroundColor: '#FF6B35' }
              ]}
              activeOpacity={0.9}
            >
              <Text style={[
                Typography.headline,
                { 
                  color: Colors.systemBackground,
                  fontWeight: Typography.weights.semibold
                }
              ]}>
                Add to Cart • ${(item.price * quantity).toFixed(2)}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      </View>
    </>
  );
}
