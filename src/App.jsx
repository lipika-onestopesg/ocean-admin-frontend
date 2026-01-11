
import "./App.css";
import { Login } from "./customComponents/Login";
import './App.css'
import { useEffect, useState } from "react";
import Dashboard from "./customComponents/Dashboard";
import { BrowserRouter as Router, Switch, Route, Redirect } from "react-router-dom";


function App() {
  const [user, setUser] = useState(() => {
    if (localStorage.getItem("userInfo") === null) {
      return null;
    } else {
      return JSON.parse(localStorage.getItem("userInfo"));
    }
  });

  useEffect(() => {
    localStorage.setItem("userInfo", JSON.stringify(user));
  }, [user]);

  return (
    <>
      <Router>
        <Switch>
          <Route path="/login"> {user ? <Redirect to="/" /> : <Login setUser={setUser} />}</Route>
          {
            user ? <Dashboard setUser={setUser} /> :
              <Redirect to="/login" />

          }
        </Switch>

      </Router>
    </>
  )
}

export default App
