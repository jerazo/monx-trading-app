import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Alert,
  ActionSheetIOS,
  Platform,
  ScrollView,
} from 'react-native';
import * as ImagePickerExpo from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../design/colors';
import { Typography } from '../design/typography';
import { Spacing } from '../design/spacing';
import { HIG } from '../design';
import { tw } from '../tw';

interface ImagePickerProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  maxImages?: number;
}

export function ImagePicker({ images, onImagesChange, maxImages = 5 }: ImagePickerProps) {
  const [isLoading, setIsLoading] = useState(false);

  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePickerExpo.requestCameraPermissionsAsync();
    const { status: mediaStatus } = await ImagePickerExpo.requestMediaLibraryPermissionsAsync();
    
    if (cameraStatus !== 'granted' || mediaStatus !== 'granted') {
      Alert.alert(
        'Permissions Required',
        'We need camera and photo library permissions to help you add images to your listing.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const showImagePicker = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Take Photo', 'Choose from Gallery'],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) {
            pickImage('camera');
          } else if (buttonIndex === 2) {
            pickImage('gallery');
          }
        }
      );
    } else {
      // For Android, show a simple alert
      Alert.alert(
        'Add Photo',
        'Choose an option',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Take Photo', onPress: () => pickImage('camera') },
          { text: 'Choose from Gallery', onPress: () => pickImage('gallery') },
        ]
      );
    }
  };

  const pickImage = async (source: 'camera' | 'gallery') => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    setIsLoading(true);
    try {
      const options: ImagePickerExpo.ImagePickerOptions = {
        mediaTypes: ImagePickerExpo.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        exif: false,
      };

      let result;
      if (source === 'camera') {
        result = await ImagePickerExpo.launchCameraAsync(options);
      } else {
        result = await ImagePickerExpo.launchImageLibraryAsync(options);
      }

      if (!result.canceled && result.assets[0]) {
        const newImages = [...images, result.assets[0].uri];
        onImagesChange(newImages);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const removeImage = (index: number) => {
    Alert.alert(
      'Remove Image',
      'Are you sure you want to remove this image?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: () => {
            const newImages = images.filter((_, i) => i !== index);
            onImagesChange(newImages);
          }
        },
      ]
    );
  };

  const canAddMore = images.length < maxImages;

  return (
    <View>
      <View style={tw`mb-4`}>
        <View style={tw`flex-row items-center justify-between mb-3`}>
          <View style={tw`flex-row items-center`}>
            <Ionicons name="camera-outline" size={20} color={Colors.systemBlue} />
            <Text style={[HIG.text.headline, tw`ml-2`]}>Photos</Text>
          </View>
          <Text style={[HIG.text.caption]}>
            {images.length}/{maxImages} photos
          </Text>
        </View>
        <Text style={[HIG.text.caption, tw`mb-4`]}>
          Add up to {maxImages} photos to showcase your item. Good photos help sell faster!
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={tw`flex-row gap-3`}>
          {/* Add Photo Button */}
          {canAddMore && (
            <TouchableOpacity
              style={[
                tw`w-24 h-24 rounded-xl border-2 border-dashed items-center justify-center`,
                {
                  borderColor: Colors.systemBlue,
                  backgroundColor: Colors.systemBlue + '08',
                }
              ]}
              onPress={showImagePicker}
              disabled={isLoading}
              activeOpacity={0.7}
            >
              {isLoading ? (
                <View style={tw`items-center`}>
                  <Ionicons name="hourglass-outline" size={24} color={Colors.systemBlue} />
                  <Text style={[Typography.caption2, { color: Colors.systemBlue, marginTop: 4 }]}>
                    Loading...
                  </Text>
                </View>
              ) : (
                <View style={tw`items-center`}>
                  <Ionicons name="add" size={24} color={Colors.systemBlue} />
                  <Text style={[Typography.caption2, { color: Colors.systemBlue, marginTop: 4 }]}>
                    Add Photo
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )}

          {/* Image Preview Grid */}
          {images.map((uri, index) => (
            <View key={index} style={tw`relative`}>
              <Image
                source={{ uri }}
                style={[
                  tw`w-24 h-24 rounded-xl`,
                  { backgroundColor: Colors.systemGray6 }
                ]}
                resizeMode="cover"
              />
              <TouchableOpacity
                style={[
                  tw`absolute -top-2 -right-2 w-6 h-6 rounded-full items-center justify-center`,
                  { backgroundColor: Colors.systemRed }
                ]}
                onPress={() => removeImage(index)}
                activeOpacity={0.8}
              >
                <Ionicons name="close" size={14} color={Colors.systemBackground} />
              </TouchableOpacity>
              
              {/* Primary badge for first image */}
              {index === 0 && (
                <View style={[
                  tw`absolute bottom-1 left-1 px-2 py-1 rounded`,
                  { backgroundColor: Colors.systemBackground + 'E6' }
                ]}>
                  <Text style={[
                    Typography.caption2,
                    { color: Colors.systemBlue, fontWeight: Typography.weights.semibold }
                  ]}>
                    Main
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Helper Text */}
      {images.length === 0 && (
        <View style={[
          tw`mt-4 p-3 rounded-lg flex-row items-start`,
          { backgroundColor: Colors.systemBlue + '08' }
        ]}>
          <Ionicons name="bulb-outline" size={16} color={Colors.systemBlue} />
          <View style={tw`ml-2 flex-1`}>
            <Text style={[
              Typography.caption1,
              { color: Colors.systemBlue, fontWeight: Typography.weights.medium }
            ]}>
              Photo Tips
            </Text>
            <Text style={[Typography.caption2, { color: Colors.systemBlue, marginTop: 2 }]}>
              • Use good lighting{'\n'}
              • Show different angles{'\n'}
              • Include any defects for preloved items{'\n'}
              • Clean the item first
            </Text>
          </View>
        </View>
      )}

      {images.length >= maxImages && (
        <View style={[
          tw`mt-4 p-3 rounded-lg flex-row items-center`,
          { backgroundColor: Colors.systemOrange + '08' }
        ]}>
          <Ionicons name="information-circle-outline" size={16} color={Colors.systemOrange} />
          <Text style={[
            Typography.caption1,
            tw`ml-2`,
            { color: Colors.systemOrange }
          ]}>
            Maximum {maxImages} photos reached. Remove a photo to add another.
          </Text>
        </View>
      )}
    </View>
  );
}
