 
// components/Themed.js
import React from 'react';
import { View, Text } from 'react-native';
6
export const H1 = ({ children }) => (
<Text style={{ fontSize: 24, fontWeight: '700', marginBottom: 12 }}>{children}
</Text>
);
export const Page = ({ children }) => (
<View style={{ flex: 1, padding: 16, backgroundColor: '#fff' }}>{children}</
View>
);