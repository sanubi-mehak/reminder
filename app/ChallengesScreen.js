// app/ChallengesScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from "react-native";
import { addChallenge, listenChallenges } from "../firebase";

export default function ChallengesScreen({ user }) {
  const [title, setTitle] = useState("");
  const [list, setList] = useState([]);

  useEffect(()=> {
    if(!user?.uid) return;
    const unsub = listenChallenges(user.uid, setList);
    return unsub;
  }, [user?.uid]);

  const save = async () => {
    if(!title.trim()) return alert("Enter challenge");
    await addChallenge({ userId: user.uid, habit: title, startDate: new Date().toISOString(), progress: 0 });
    setTitle("");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.h}>Challenges / Habits</Text>
      <TextInput placeholder="Name of habit" value={title} onChangeText={setTitle} style={styles.input}/>
      <TouchableOpacity style={styles.btn} onPress={save}><Text style={styles.btntxt}>Create</Text></TouchableOpacity>

      <FlatList data={list} keyExtractor={i=>i.id} renderItem={({item})=>(
        <View style={styles.card}><Text style={{fontWeight:"700"}}>{item.habit}</Text><Text>Progress: {item.progress || 0}%</Text></View>
      )}/>
    </View>
  );
}
const styles=StyleSheet.create({container:{flex:1,padding:16},h:{fontSize:20,fontWeight:"700"},input:{borderWidth:1,borderColor:"#ddd",padding:10,borderRadius:8,marginBottom:10},btn:{backgroundColor:"#1976D2",padding:12,borderRadius:8,alignItems:"center"},btntxt:{color:"#fff",fontWeight:"700"},card:{padding:12,backgroundColor:"#fff",borderRadius:8,marginBottom:10}});
