// app/RewardsScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { listenUserRewards } from "../firebase";

export default function RewardsScreen({ user }) {
  const [rewards, setRewards] = useState([]);

  useEffect(()=> {
    if(!user?.uid) return;
    const unsub = listenUserRewards(user.uid, setRewards);
    return unsub;
  }, [user?.uid]);

  const totalPoints = rewards.reduce((s, r) => s + (r.points||0), 0);

  return (
    <View style={styles.container}>
      <Text style={styles.h}>Rewards</Text>
      <Text style={{fontSize:18,fontWeight:"700"}}>Points: {totalPoints}</Text>
      <FlatList data={rewards} keyExtractor={i=>i.id} renderItem={({item})=>(
        <View style={styles.card}><Text>{item.reason || "Task/Challenge"}</Text><Text>+{item.points} pts</Text></View>
      )}/>
    </View>
  );
}
const styles=StyleSheet.create({container:{flex:1,padding:16},h:{fontSize:20,fontWeight:"700",marginBottom:10},card:{padding:12,backgroundColor:"#fff",borderRadius:8,marginBottom:10}});
