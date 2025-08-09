import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, Image, RefreshControl, FlatList, TextInput as RNTextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../api';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../design/colors';
import { Typography } from '../design/typography';
import { Spacing } from '../design/spacing';
import { HIG } from '../design';
import { tw } from '../tw';

type Item = {
  id: string;
  title: string;
  price: number;
  conditionType: 'NEW' | 'PRELOVED';
  images: string[];
  createdAt: string;
  user: { id: string; name: string };
};

type FilterType = 'ALL' | 'NEW' | 'PRELOVED';
type ViewType = 'list' | 'grid';

export default function ItemsScreen() {
  const [items, setItems] = useState<Item[]>([]);
  const [filteredItems, setFilteredItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [viewType, setViewType] = useState<ViewType>('list');
  const [searchText, setSearchText] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const navigation = useNavigation<any>();

  const loadItems = async () => {
    try {
      // Fetch all items without type filter
      const response = await api.get('/items', { params: { take: 50 } });
      setItems(response.data.items || []);
      applyFilter(response.data.items || [], filter);
    } catch (error) {
      console.error('Failed to load items:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const applyFilter = (itemList: Item[], filterType: FilterType, searchQuery: string = '') => {
    let filtered = itemList;
    
    // Apply condition filter
    if (filterType !== 'ALL') {
      filtered = filtered.filter(item => item.conditionType === filterType);
    }
    
    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(item => 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.user?.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredItems(filtered);
  };

  useEffect(() => {
    loadItems();
  }, []);

  useEffect(() => {
    applyFilter(items, filter, searchText);
  }, [filter, items, searchText]);

  const toggleFavorite = (itemId: string) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(itemId)) {
      newFavorites.delete(itemId);
    } else {
      newFavorites.add(itemId);
    }
    setFavorites(newFavorites);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadItems();
  };

  const getConditionColor = (conditionType: string) => {
    return conditionType === 'NEW' ? Colors.trading.new : Colors.trading.preloved;
  };

  const getConditionIcon = (conditionType: string) => {
    return conditionType === 'NEW' ? 'sparkles' : 'heart';
  };

  const renderViewToggle = () => {
    return (
      <View style={tw`flex-row gap-2`}>
        <TouchableOpacity
          style={[
            tw`w-10 h-10 rounded-lg items-center justify-center`,
            {
              backgroundColor: viewType === 'list' ? Colors.label : Colors.systemGray6,
            }
          ]}
          onPress={() => setViewType('list')}
          activeOpacity={0.7}
        >
          <Ionicons 
            name="list" 
            size={20} 
            color={viewType === 'list' ? Colors.systemBackground : Colors.secondaryLabel} 
          />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            tw`w-10 h-10 rounded-lg items-center justify-center`,
            {
              backgroundColor: viewType === 'grid' ? Colors.label : Colors.systemGray6,
            }
          ]}
          onPress={() => setViewType('grid')}
          activeOpacity={0.7}
        >
          <Ionicons 
            name="grid" 
            size={20} 
            color={viewType === 'grid' ? Colors.systemBackground : Colors.secondaryLabel} 
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderListItem = ({ item }: { item: Item }) => {
    const conditionColor = getConditionColor(item.conditionType);
    const conditionIcon = getConditionIcon(item.conditionType);
    const hasImage = item.images && item.images.length > 0;
    const isFavorite = favorites.has(item.id);

    return (
      <TouchableOpacity
        style={[
          tw`flex-row p-4 mb-3 rounded-2xl`,
          { backgroundColor: Colors.systemBackground },
          HIG.shadows.small
        ]}
        onPress={() => navigation.navigate('ItemDetail', { id: item.id })}
        activeOpacity={0.95}
      >
        {/* Product Image */}
        <View style={tw`mr-4`}>
          {hasImage ? (
            <Image
              source={{ uri: item.images[0] }}
              style={[
                tw`rounded-xl`,
                { 
                  width: 80,
                  height: 80,
                  backgroundColor: Colors.systemGray6,
                }
              ]}
              resizeMode="cover"
            />
          ) : (
            <View style={[
              tw`rounded-xl items-center justify-center`,
              { 
                width: 80,
                height: 80,
                backgroundColor: Colors.systemGray6,
              }
            ]}>
              <Ionicons name="image-outline" size={24} color={Colors.systemGray3} />
            </View>
          )}
          
          {/* Condition Badge */}
          <View style={[
            tw`absolute -top-1 -left-1 px-2 py-1 rounded-full flex-row items-center`,
            { backgroundColor: conditionColor }
          ]}>
            <Ionicons name={conditionIcon} size={10} color={Colors.systemBackground} />
            <Text style={[
              Typography.caption2,
              tw`ml-1`,
              { 
                color: Colors.systemBackground, 
                fontWeight: Typography.weights.semibold,
                fontSize: 8,
              }
            ]}>
              {item.conditionType === 'NEW' ? 'NEW' : 'PRE'}
            </Text>
          </View>
        </View>

        {/* Product Info */}
        <View style={tw`flex-1 justify-between`}>
          <View>
            <Text 
              style={[
                Typography.headline,
                { fontWeight: Typography.weights.semibold, marginBottom: 2 }
              ]}
              numberOfLines={2}
            >
              {item.title}
            </Text>
            
            <Text style={[
              Typography.caption1,
              { color: Colors.secondaryLabel, marginBottom: 4 }
            ]}>
              by {item.user?.name || 'Unknown'}
            </Text>
          </View>
          
          <View style={tw`flex-row items-center justify-between`}>
            <Text style={[
              Typography.title3,
              { 
                color: Colors.label, 
                fontWeight: Typography.weights.bold,
              }
            ]}>
              ${item.price}
            </Text>
            
            <Text style={[
              Typography.caption1,
              { color: Colors.tertiaryLabel }
            ]}>
              each
            </Text>
          </View>
        </View>

        {/* Favorite Button */}
        <TouchableOpacity
          style={tw`ml-3 justify-start pt-1`}
          onPress={() => toggleFavorite(item.id)}
          activeOpacity={0.7}
        >
          <Ionicons 
            name={isFavorite ? 'heart' : 'heart-outline'} 
            size={22} 
            color={isFavorite ? Colors.systemRed : Colors.systemGray} 
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={HIG.containers.screen}>
        <View style={tw`flex-1 justify-center items-center`}>
          <ActivityIndicator size="large" color={Colors.systemBlue} />
          <Text style={[HIG.text.secondary, tw`mt-4`]}>Loading marketplace...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={HIG.containers.screen}>
      <View style={tw`flex-1`}>
        {/* Header */}
        <View style={tw`px-4 pt-2 pb-4`}>
          {/* Search Bar */}
          <View style={[
            tw`flex-row items-center px-4 py-3 rounded-2xl mb-4`,
            { backgroundColor: Colors.systemGray6 }
          ]}>
            <Ionicons name="search" size={20} color={Colors.systemGray} />
            <RNTextInput
              placeholder="Search here..."
              placeholderTextColor={Colors.systemGray}
              value={searchText}
              onChangeText={setSearchText}
              style={[
                tw`flex-1 ml-3`,
                Typography.body,
                { color: Colors.label }
              ]}
            />
          </View>
          
          {/* Section Header */}
          <View style={tw`flex-row items-center justify-between`}>
            <Text style={[
              Typography.title3,
              { fontWeight: Typography.weights.bold }
            ]}>
              Newest Products
            </Text>
            
            {renderViewToggle()}
          </View>
        </View>

        {/* Items List */}
        <FlatList
          data={filteredItems}
          renderItem={renderListItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={tw`px-4 pb-4`}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.systemBlue]}
              tintColor={Colors.systemBlue}
            />
          }
          ListEmptyComponent={
            <View style={tw`flex-1 justify-center items-center py-16`}>
              <Ionicons name="storefront-outline" size={64} color={Colors.systemGray} />
              <Text style={[HIG.text.title, tw`text-center mt-4 mb-2`]}>
                {searchText ? 'No Results Found' : 'No Products Yet'}
              </Text>
              <Text style={[HIG.text.secondary, tw`text-center px-8`]}>
                {searchText 
                  ? `No items match "${searchText}". Try a different search.`
                  : 'Be the first to list something amazing!'
                }
              </Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}
