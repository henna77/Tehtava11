import { useState, useEffect } from "react";
import { View, Text, TextInput, Button, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("shopdb");

export default function App() {

  const [product, setProduct] = useState("");
  const [amount, setAmount] = useState("");
  const [items, setItems] = useState([]);



  const initialize = async () => {
    try {
      await db.execAsync(
        `CREATE TABLE IF NOT EXISTS shopping (id INTEGER PRIMARY KEY AUTOINCREMENT, product TEXT, amount TEXT);`
      );
    } catch (e) {
      console.error("Error creating table:", e);
    }
  }

  useEffect(() => {
    initialize();
    updateItems();
  }, []);

  const saveItem = async () => {
    try {
      await db.runAsync("INSERT INTO shopping (product, amount) VALUES (?, ?)", product, amount
      );

      setProduct("");
      setAmount("");
      updateItems();
    } catch (e) {
      console.error("Error saving item:", e);
    }

  }

  const updateItems = async () => {
    try {
      const list = await db.getAllAsync("SELECT * FROM shopping");
      setItems(list);
    } catch (e) {
      console.error("Error updating items:", e);
    }

  };

  const deleteItem = async (id) => {
    try {
      await db.runAsync("DELETE FROM shopping WHERE id = ?", id);
      await updateItems();
    } catch (e) {
      console.error("Error deleting item:", e);
    }

  };

  return (
    <View style={styles.container}>

      <TextInput
        placeholder="Product"
        value={product}
        onChangeText={setProduct}
        style={{ borderWidth: 1, marginBottom: 10 }}
      />

      <TextInput
        placeholder="Amount"
        value={amount}
        onChangeText={setAmount}
        style={{ borderWidth: 1, marginBottom: 10 }}
      />

      <TouchableOpacity style={styles.button} onPress={saveItem}>
        <Text style={styles.buttonText}>SAVE</Text>
      </TouchableOpacity>
      <Text style={{ marginTop: 20, fontSize: 18 }}>Shopping list</Text>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.itemText}>
              {item.product}, {item.amount}
            </Text>

            <TouchableOpacity onPress={() => deleteItem(item.id)}>
              <Text style={styles.link}>bought</Text>
            </TouchableOpacity>
          </View>
        )}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 40
  },

  input: {
    borderWidth: 0.5,
    marginBottom: 5,
    padding: 5
  },

  row: {
    flexDirection: "row",
    marginTop: 10
  },

  itemText: {
    flex: 1
  },

  link: {
    color: "blue"
  },

  button: {
    backgroundColor: "#014d05",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    alignItems: "center"
  },

  buttonText: {
    color: "white",
    fontSize: 15
  }
});

