const express = require("express");
const fs = require("node:fs/promises");
const path = require("node:path");

const port = 3000;
const app = express();
const fullPath = path.resolve("users.json");



app.use(express.json());



async function getUsers() {
    try {
        const data = await fs.readFile(fullPath, "utf-8")
        const users = JSON.parse(data)
        return users
    } catch (error) {
        return []
    }
}

async function saveUsers(users) {
    return await fs.writeFile(fullPath, JSON.stringify(users, null, 2))
}



app.post("/addUser", async (req, res) => {
    const { name, age, email } = req.body;

    const users = await getUsers();

    const emailExists = users.find((user) => user.email == email);

    if (emailExists) {
        return res.status(400).json({
            message: "Email already exists."
        });
    }

    const newUser = {
        id: Date.now().toString(),
        name,
        age,
        email
    };

    users.push(newUser);

    await saveUsers(users);

    res.status(201).json({
        message: "User added successfully"
    });
});





app.patch("/updateUser/:id", async (req, res) => {
    const  id  = req.params.id;
    const { name, age, email } = req.body;

    const users = await getUsers();

    const user = users.find((user) => user.id === id);

    if (!user) {
        return res.status(404).json({
            message: "User not found."
        });
    }

    if (email && users.some( (user) => user.email == email && user.id != id )) {
         return res.status(400).json({ message: "Email owned by someone else."
            
          });
        }
if (email) user.email = email
                if (name) user.name = name
                if (age) user.age = age

    await saveUsers(users);

    res.status(200).json({
        message: "User updated successfully"
    });
});






app.delete("/deleteUser{/:id}", async (req, res) => {
    const id = req.params.id || req.body.id;

    const users = await getUsers();

    const userIndex = users.findIndex((user) => user.id === id);

    if (userIndex === -1) {
        return res.status(404).json({
            message: "User not found."
        });
    }

    users.splice(userIndex, 1);

    await saveUsers(users);

    res.status(200).json({
        message: "User deleted successfully"
    });
});






app.get("/users", async (req, res) => {

    const users = await getUsers();

    res.status(200).json({ message: "done", users });
});










app.get("/user/:id", async (req, res) => {
    const id = req.params.id;

    const users = await getUsers();

    const user = users.find((user) => user.id === id);

    if (!user) {
        return res.status(404).json({
            message: "User not found."
        });
    }

    res.status(200).json({ message: "done", user });
});




app.get("/getByName", async (req, res) => {
    const { name } = req.query;

    const users = await getUsers();

    const user = users.find((user) => user.name.toLowerCase() === name.toLowerCase());

    if (!user) {
        return res.status(404).json({
            message: "User name not found."
        });
    }

    res.status(200).json({ message: "done", user });
});









app.get("/users/filter", async (req, res) => {
    const minAge = Number(req.query.minAge);

    const users = await getUsers();

    const filteredUsers = users.filter((user) => user.age >= minAge);

     if (filteredUsers.length === 0) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.status(200).json({ message: "done", users: filteredUsers });
});





app.use((req, res) => {
    res.status(404).send('Invalid route');
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}/`);
});