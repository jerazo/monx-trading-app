import React, { useState } from 'react';
import { View, Text, Alert, ScrollView, Switch, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../api';
import { Colors } from '../design/colors';
import { Typography } from '../design/typography';
import { Spacing } from '../design/spacing';
import { HIG } from '../design';
import { Button } from '../components/Button';
import { TextInput } from '../components/TextInput';
import { ImagePicker } from '../components/ImagePicker';
import { tw } from '../tw';

export default function CreateItemScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [isPreloved, setIsPreloved] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (!price.trim()) {
      newErrors.price = 'Price is required';
    } else if (isNaN(Number(price)) || Number(price) <= 0) {
      newErrors.price = 'Please enter a valid price';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submit = async () => {
    if (!validateForm()) return;
    
    setIsLoading(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
        conditionType: isPreloved ? 'PRELOVED' : 'NEW',
        images: images,
      };
      await api.post('/items', payload);
      
      Alert.alert(
        'Success!', 
        `Your ${isPreloved ? 'preloved' : 'new'} item has been listed.`,
        [{ text: 'OK', style: 'default' }]
      );
      
      // Reset form
      setTitle('');
      setDescription('');
      setPrice('');
      setIsPreloved(false);
      setImages([]);
      setErrors({});
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || e.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={HIG.containers.screen}>
      <ScrollView style={tw`flex-1`} contentInsetAdjustmentBehavior="automatic">
        <View style={tw`p-4`}>
          {/* Header Section */}
          <View style={tw`mb-6`}>
            <Text style={[HIG.text.title, tw`mb-2`]}>List Your Item</Text>
            <Text style={[HIG.text.secondary]}>
              Share details about your item to attract buyers
            </Text>
          </View>

          {/* Item Details Card */}
          <View style={[HIG.containers.card, tw`mb-6`]}>
            <View style={tw`mb-1`}>
              <View style={tw`flex-row items-center mb-4`}>
                <Ionicons name="cube-outline" size={20} color={Colors.systemBlue} />
                <Text style={[HIG.text.headline, tw`ml-2`]}>Item Details</Text>
              </View>
            </View>

            <View style={tw`mb-4`}>
              <TextInput
                label="Title"
                placeholder="What are you selling?"
                value={title}
                onChangeText={(text) => {
                  setTitle(text);
                  if (errors.title) setErrors(prev => ({ ...prev, title: '' }));
                }}
                error={errors.title}
                autoCapitalize="words"
                maxLength={100}
              />
            </View>

            <View style={tw`mb-4`}>
              <TextInput
                label="Description"
                placeholder="Describe your item's condition, features, etc."
                value={description}
                onChangeText={(text) => {
                  setDescription(text);
                  if (errors.description) setErrors(prev => ({ ...prev, description: '' }));
                }}
                error={errors.description}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={500}
                style={{ minHeight: 100 }}
              />
            </View>

            <View style={tw`mb-4`}>
              <TextInput
                label="Price"
                placeholder="0.00"
                value={price}
                onChangeText={(text) => {
                  setPrice(text);
                  if (errors.price) setErrors(prev => ({ ...prev, price: '' }));
                }}
                error={errors.price}
                keyboardType="decimal-pad"
                maxLength={10}
              />
            </View>
          </View>

          {/* Images Card */}
          <View style={[HIG.containers.card, tw`mb-6`]}>
            <ImagePicker
              images={images}
              onImagesChange={setImages}
              maxImages={5}
            />
          </View>

          {/* Condition Selection Card */}
          <View style={[HIG.containers.card, tw`mb-6`]}>
            <View style={tw`mb-4`}>
              <View style={tw`flex-row items-center`}>
                <Ionicons name="checkmark-circle-outline" size={20} color={Colors.systemBlue} />
                <Text style={[HIG.text.headline, tw`ml-2`]}>Item Condition</Text>
              </View>
              <Text style={[HIG.text.caption, tw`mt-1`]}>
                Select the condition that best describes your item
              </Text>
            </View>

            {/* Condition Toggle */}
            <View style={tw`flex-row gap-3`}>
              <TouchableOpacity
                style={[
                  tw`flex-1 p-4 rounded-xl border-2 flex-row items-center justify-center`,
                  {
                    borderColor: !isPreloved ? Colors.trading.new : Colors.systemGray4,
                    backgroundColor: !isPreloved ? Colors.trading.new + '10' : Colors.systemBackground,
                  }
                ]}
                onPress={() => setIsPreloved(false)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="sparkles"
                  size={20}
                  color={!isPreloved ? Colors.trading.new : Colors.systemGray}
                />
                <Text style={[
                  Typography.headline,
                  tw`ml-2`,
                  {
                    color: !isPreloved ? Colors.trading.new : Colors.secondaryLabel,
                    fontWeight: !isPreloved ? Typography.weights.semibold : Typography.weights.regular,
                  }
                ]}>
                  New
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  tw`flex-1 p-4 rounded-xl border-2 flex-row items-center justify-center`,
                  {
                    borderColor: isPreloved ? Colors.trading.preloved : Colors.systemGray4,
                    backgroundColor: isPreloved ? Colors.trading.preloved + '10' : Colors.systemBackground,
                  }
                ]}
                onPress={() => setIsPreloved(true)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="heart"
                  size={20}
                  color={isPreloved ? Colors.trading.preloved : Colors.systemGray}
                />
                <Text style={[
                  Typography.headline,
                  tw`ml-2`,
                  {
                    color: isPreloved ? Colors.trading.preloved : Colors.secondaryLabel,
                    fontWeight: isPreloved ? Typography.weights.semibold : Typography.weights.regular,
                  }
                ]}>
                  Preloved
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={[HIG.text.caption, tw`mt-3 text-center`]}>
              {isPreloved 
                ? "Previously owned items with character and history"
                : "Brand new, unused items in original condition"
              }
            </Text>
          </View>

          {/* Submit Button */}
          <View style={tw`mb-8`}>
            <Button
              title={isLoading ? "Publishing..." : "Publish Item"}
              onPress={submit}
              disabled={isLoading}
              loading={isLoading}
              fullWidth
              size="large"
            />
          </View>

          {/* Helper Text */}
          <View style={[tw`p-4 rounded-xl mb-4`, { backgroundColor: Colors.systemBlue + '08' }]}>
            <View style={tw`flex-row items-start`}>
              <Ionicons name="information-circle-outline" size={20} color={Colors.systemBlue} />
              <View style={tw`ml-3 flex-1`}>
                <Text style={[Typography.subheadline, { color: Colors.systemBlue, fontWeight: Typography.weights.semibold }]}>
                  Listing Tips
                </Text>
                <Text style={[Typography.caption1, { color: Colors.systemBlue, marginTop: 2 }]}>
                  • Use descriptive titles{'\n'}
                  • Add clear, well-lit photos{'\n'}
                  • Be honest about condition{'\n'}
                  • Set competitive prices
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
