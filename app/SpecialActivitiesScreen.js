// app/SpecialActivitiesScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from "react-native";
import { addActivity, listenActivities } from "../firebase";

export default function SpecialActivitiesScreen({ user }) {
  const [title, setTitle] = useState("");
  const [list, setList] = useState([]);

  useEffect(()=> {
    if(!user?.uid) return;
    const unsub = listenActivities(user.uid, setList);
    return unsub;
  }, [user?.uid]);

  const save = async ()=> {
    if(!title.trim()) return alert("Enter activity");
    await addActivity({ userId: user.uid, activityName: title, scheduledDate: new Date().toISOString() });
    setTitle("");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.h}>Special Activities</Text>
      <TextInput placeholder="Activity title" value={title} onChangeText={setTitle} style={styles.input}/>
      <TouchableOpacity style={styles.btn} onPress={save}><Text style={styles.btntxt}>Add</Text></TouchableOpacity>
      <FlatList data={list} keyExtractor={i=>i.id} renderItem={({item})=>(
        <View style={styles.card}><Text>{item.activityName}</Text><Text>{new Date(item.scheduledDate).toLocaleString()}</Text></View>
      )}/>
    </View>
  );
}
const styles=StyleSheet.create({container:{flex:1,padding:16},h:{fontSize:20,fontWeight:"700"},input:{borderWidth:1,borderColor:"#ddd",padding:10,borderRadius:8,marginBottom:10},btn:{backgroundColor:"#1976D2",padding:12,borderRadius:8,alignItems:"center"},btntxt:{color:"#fff",fontWeight:"700"},card:{padding:12,backgroundColor:"#fff",borderRadius:8,marginBottom:10}});
