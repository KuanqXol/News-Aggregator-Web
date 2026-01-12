import {
  Switch,
  Route
} from "react-router-dom";
import Login from '../components/Login/Login';
import Register from '../components/Register/Register';
import Users from '../components/ManageUsers/Users';
import PrivateRoutes from "./PrivateRoutes";
import Home from "../components/Home/Home";
import Projects from "../components/Projects/Projects";
import PostDetail from "../components/PostDetail/PostDetail";
import Profile from "../components/ProfilePage/ProfilePage";
import SearchResults from "../components/Navigation/SearchResults";
import ForgotPassword from "../components/ForgotPass/ForgotPassword";
const AppRoutes = (props) => {

  const Project = () => {
    return (
      <span>Project</span>
    )
  }

  return (
    <>
      <Switch>
        <PrivateRoutes path="/profile/:id" component={Profile} allowedGroups={[1, 2, 3]} />
        {/* <PrivateRoutes path="/yeuthich/:user" component={FavoritePage} allowedGroups={[1, 2, 3]} /> */}
        <PrivateRoutes path="/projects" component={Projects} allowedGroups={[1, 2]} />
        <Route path="/" exact>
          <Home />
        </Route>
        <Route path="/post/:id" component={PostDetail} />
        <PrivateRoutes path="/users" component={Users} allowedGroups={[1]} />

        <Route path="/search" component={SearchResults} />
        <Route path="/Login">
          <Login />
        </Route>
        <Route path="/Register">
          <Register />
        </Route>
        <Route path="/forgot-password">
          <ForgotPassword />
        </Route>
        <Route path='*'>
          <h1>404 Not Found</h1>
        </Route>
      </Switch >
    </>
  )
}

export default AppRoutes;