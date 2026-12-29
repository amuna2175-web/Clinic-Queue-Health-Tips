import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  ScrollView,
} from 'react-native';

// Hubi in IP-gan uu yahay kan kombiyuutarkaaga (ipconfig)
const API_URL = 'http://192.168.8.29:5000';

export default function ProfileScreen({ navigation, route }) {
  const userFromParams = route?.params?.user;

  const [fullName, setFullName] = useState(userFromParams?.name || 'Muna Adem');
  const [phone, setPhone] = useState(userFromParams?.phone || '0636533065');
  const [email, setEmail] = useState(userFromParams?.email || 'muna@gmail.com');
  const [role, setRole] = useState(userFromParams?.role || 'Patient');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (route?.params?.user) {
      setFullName(route.params.user.name || '');
      setPhone(route.params.user.phone || '');
      setEmail(route.params.user.email || '');
      setRole(route.params.user.role || 'Patient');
    }
  }, [route?.params?.user]);

  const handleSaveProfile = async () => {
    try {
      const userId = userFromParams?._id || userFromParams?.id;
      if (userId) {
        await fetch(`${API_URL}/api/users/${userId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: fullName, phone, email, role }),
        });
      }
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully.');
    } catch (error) {
      setIsEditing(false);
      Alert.alert('Updated Locally', 'Changes saved on screen.');
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          if (navigation?.replace) {
            navigation.replace('Login');
          } else if (navigation?.navigate) {
            navigation.navigate('Login');
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>My Profile</Text>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Full name</Text>
          <TextInput
            style={[styles.input, !isEditing && styles.inputDisabled]}
            value={fullName}
            onChangeText={setFullName}
            editable={isEditing}
            placeholder="Full name"
            placeholderTextColor="#6b7280"
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Phone</Text>
          <TextInput
            style={[styles.input, !isEditing && styles.inputDisabled]}
            value={phone}
            onChangeText={setPhone}
            editable={isEditing}
            keyboardType="phone-pad"
            placeholder="Phone"
            placeholderTextColor="#6b7280"
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={[styles.input, !isEditing && styles.inputDisabled]}
            value={email}
            onChangeText={setEmail}
            editable={isEditing}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="Email"
            placeholderTextColor="#6b7280"
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Role</Text>
          <TextInput
            style={[styles.input, !isEditing && styles.inputDisabled]}
            value={role}
            onChangeText={setRole}
            editable={isEditing}
            placeholder="Role"
            placeholderTextColor="#6b7280"
          />
        </View>

        <TouchableOpacity
          style={styles.editButton}
          onPress={isEditing ? handleSaveProfile : () => setIsEditing(true)}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>
            {isEditing ? 'Save Profile' : 'Edit Profile'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f6fb',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 30,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: '#1e5bb8',
    textAlign: 'center',
    marginBottom: 28,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    color: '#374151',
    marginBottom: 8,
    fontWeight: '400',
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
    color: '#4b5563',
  },
  inputDisabled: {
    backgroundColor: '#ececec',
    borderColor: '#dcdcdc',
  },
  editButton: {
    backgroundColor: '#16a34a', // Midab cagaar ah (Green)
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 14,
  },
  logoutButton: {
    backgroundColor: '#cf2a2a',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 14,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
  },
});