// function getData(success) {

//   if (success) {
//     return Promise.resolve("Data loaded!");
//   } else {
//     return Promise.reject("Failed to load data");
//   }
// }

// getData(true)
//   .then((data) => console.log(data))   // "Data loaded!"
//   .catch((err) => console.error(err));

// getData(false)
//   .then((data) => console.log(data))
//   .catch((err) => console.error(err)); // "Failed to load data"
const user = {"name":"surajit giri"}
 const initials = user.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U"

    console.log(initials);
    