import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../api';
import { useRoute, RouteProp } from '@react-navigation/native';
import { Colors } from '../design/colors';
import { Typography } from '../design/typography';
import { Spacing } from '../design/spacing';
import { HIG } from '../design';
import { Button } from '../components/Button';
import { TextInput } from '../components/TextInput';
import { tw } from '../tw';

 type RouteParams = { UserProfile: { id: string } };

type Profile = {
  id: string;
  name: string;
  bio?: string;
  ratingAverage: number;
  ratingsCount: number;
};

type Rating = { id: string; score: number; comment?: string; rater: { id: string; name: string } };

export default function UserProfileScreen() {
  const route = useRoute<RouteProp<RouteParams, 'UserProfile'>>();
  const { id } = route.params;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState('5');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const load = async () => {
    try {
      const [p, r] = await Promise.all([
        api.get(`/users/${id}`),
        api.get(`/users/${id}/ratings`),
      ]);
      setProfile(p.data);
      setRatings(r.data);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const submit = async () => {
    if (!score || isNaN(Number(score))) {
      Alert.alert('Invalid Rating', 'Please enter a valid score between 1-5');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await api.post(`/users/${id}/ratings`, { 
        score: Number(score), 
        comment: comment.trim() || undefined 
      });
      setComment('');
      setScore('5');
      Alert.alert('Success', 'Your rating has been submitted!');
      load();
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={HIG.containers.screen}>
        <View style={tw`flex-1 justify-center items-center`}>
          <ActivityIndicator size="large" color={Colors.systemBlue} />
          <Text style={[HIG.text.secondary, tw`mt-4`]}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={HIG.containers.screen}>
        <View style={tw`flex-1 justify-center items-center p-8`}>
          <Ionicons name="person-circle-outline" size={64} color={Colors.systemGray} />
          <Text style={[HIG.text.title, tw`text-center mt-4 mb-2`]}>Profile Not Found</Text>
          <Text style={[HIG.text.secondary, tw`text-center`]}>
            This user profile may have been removed or doesn't exist.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const renderStars = (rating: number, size: number = 16) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? 'star' : 'star-outline'}
          size={size}
          color={Colors.systemYellow}
        />
      );
    }
    return stars;
  };

  return (
    <SafeAreaView style={HIG.containers.screen}>
      <ScrollView style={tw`flex-1`} contentInsetAdjustmentBehavior="automatic">
        <View style={tw`p-4`}>
          {/* Profile Header Card */}
          <View style={[HIG.containers.card, tw`mb-6`]}>
            <View style={tw`items-center mb-4`}>
              <View style={[
                tw`w-20 h-20 rounded-full items-center justify-center mb-3`,
                { backgroundColor: Colors.systemBlue + '20' }
              ]}>
                <Ionicons name="person" size={40} color={Colors.systemBlue} />
              </View>
              
              <Text style={[HIG.text.title, tw`text-center mb-2`]}>{profile.name}</Text>
              
              {profile.bio && (
                <Text style={[HIG.text.secondary, tw`text-center mb-3`]}>
                  {profile.bio}
                </Text>
              )}
              
              <View style={tw`flex-row items-center`}>
                <View style={tw`flex-row mr-2`}>
                  {renderStars(Math.round(profile.ratingAverage || 0), 20)}
                </View>
                <Text style={[Typography.headline, { fontWeight: Typography.weights.semibold }]}>
                  {profile.ratingAverage?.toFixed(1) || '0.0'}
                </Text>
                <Text style={[HIG.text.secondary, tw`ml-2`]}>
                  ({profile.ratingsCount} {profile.ratingsCount === 1 ? 'rating' : 'ratings'})
                </Text>
              </View>
            </View>
          </View>

          {/* Rate User Card */}
          <View style={[HIG.containers.card, tw`mb-6`]}>
            <View style={tw`mb-4`}>
              <View style={tw`flex-row items-center mb-3`}>
                <Ionicons name="star-outline" size={20} color={Colors.systemBlue} />
                <Text style={[HIG.text.headline, tw`ml-2`]}>Rate This User</Text>
              </View>
              <Text style={[HIG.text.caption]}>
                Share your experience with other community members
              </Text>
            </View>

            <View style={tw`mb-4`}>
              <Text style={[Typography.subheadline, tw`mb-3`, { fontWeight: Typography.weights.medium }]}>
                Select Rating
              </Text>
              <View style={tw`flex-row justify-center gap-2 mb-4`}>
                {[1, 2, 3, 4, 5].map((rating) => (
                  <TouchableOpacity
                    key={rating}
                    onPress={() => setScore(rating.toString())}
                    style={tw`p-2`}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={rating <= Number(score) ? 'star' : 'star-outline'}
                      size={32}
                      color={rating <= Number(score) ? Colors.systemYellow : Colors.systemGray3}
                    />
                  </TouchableOpacity>
                ))}
              </View>
              
              <View style={tw`mb-4`}>
                <TextInput
                  label="Comment (Optional)"
                  placeholder="Share details about your experience..."
                  value={comment}
                  onChangeText={setComment}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  maxLength={300}
                  style={{ minHeight: 80 }}
                />
              </View>
              
              <Button
                title={isSubmitting ? "Submitting..." : "Submit Rating"}
                onPress={submit}
                disabled={isSubmitting}
                loading={isSubmitting}
                fullWidth
              />
            </View>
          </View>

          {/* Ratings History Card */}
          <View style={[HIG.containers.card]}>
            <View style={tw`mb-4`}>
              <View style={tw`flex-row items-center justify-between mb-3`}>
                <View style={tw`flex-row items-center`}>
                  <Ionicons name="chatbubbles-outline" size={20} color={Colors.systemBlue} />
                  <Text style={[HIG.text.headline, tw`ml-2`]}>Recent Ratings</Text>
                </View>
                <Text style={[HIG.text.caption]}>
                  {ratings.length} {ratings.length === 1 ? 'review' : 'reviews'}
                </Text>
              </View>
            </View>

            {ratings.length === 0 ? (
              <View style={tw`py-8 items-center`}>
                <Ionicons name="star-outline" size={32} color={Colors.systemGray} />
                <Text style={[HIG.text.secondary, tw`text-center mt-2`]}>
                  No ratings yet. Be the first to rate this user!
                </Text>
              </View>
            ) : (
              <FlatList
                data={ratings}
                keyExtractor={(r) => r.id}
                scrollEnabled={false}
                renderItem={({ item: r, index }) => (
                  <View style={[
                    tw`py-3`,
                    index !== ratings.length - 1 && tw`border-b border-[${Colors.separator}]`
                  ]}>
                    <View style={tw`flex-row items-center justify-between mb-2`}>
                      <View style={tw`flex-row items-center flex-1`}>
                        <Ionicons name="person-circle" size={20} color={Colors.systemBlue} />
                        <Text style={[
                          Typography.subheadline,
                          tw`ml-2`,
                          { fontWeight: Typography.weights.semibold }
                        ]}>
                          {r.rater?.name || 'Anonymous'}
                        </Text>
                      </View>
                      <View style={tw`flex-row items-center`}>
                        {renderStars(r.score)}
                        <Text style={[Typography.caption1, tw`ml-2`]}>
                          {r.score}/5
                        </Text>
                      </View>
                    </View>
                    
                    {r.comment && (
                      <Text style={[HIG.text.body, tw`mt-1`, { lineHeight: 20 }]}>
                        {r.comment}
                      </Text>
                    )}
                  </View>
                )}
              />
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
