import './sidebar.css';
import {NavLink} from 'react-router-dom';


const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="sidebarWrapper">
        <div className="sidebarMenu">
          <h2 className="sidebarTitle">Dashboard</h2>
          <ul className="sidebarList">
            <NavLink
              className="sidebarListItem link"
              exact
              to="/"
              activeClassName="active"
            >
              <li className="listItemSidebar">Home</li>
            </NavLink>
            <NavLink className="sidebarListItem link" to="/pageanalytics">
              <li className="listItemSidebar">Analytics</li>
            </NavLink>
            <NavLink className="sidebarListItem link" to="/appusers">
              <li className="listItemSidebar">App users</li>
            </NavLink>
            <NavLink className="sidebarListItem link" to="/ads">
              <li className="listItemSidebar">Advertisment</li>
            </NavLink>
          </ul>
        </div>
        <div className="sidebarMenu">
          <h2 className="sidebarTitle">Quick Menu</h2>
          <ul className="sidebarList">
            <NavLink
              className="sidebarListItem link"
              activeClassName="active"
              to="/users"
            >
              <li className="listItemSidebar">Users</li>
            </NavLink>
            <NavLink
              className="sidebarListItem link"
              activeClassName="active"
              to="/posts"
            >
              <li className="listItemSidebar">Posts</li>
            </NavLink>
            <NavLink
              className="sidebarListItem link"
              activeClassName="active"
              to="/events"
            >
              <li className="listItemSidebar">Events</li>
            </NavLink>
          </ul>
        </div>
        <div className="sidebarMenu">
          <h2 className="sidebarTitle">Data Add Operations</h2>
          <ul className="sidebarList">
            <NavLink
              className="sidebarListItem link"
              activeClassName="active"
              to="/categorys"
            >
              <li className="listItemSidebar">Categories</li>
            </NavLink>
          </ul>
        </div>
        <div className="sidebarMenu">
          <h2 className="sidebarTitle">Posts External</h2>
          <ul className="sidebarList">
            <NavLink className="sidebarListItem link" to="/submittedposts">
              <li className="listItemSidebar">Submited Posts</li>
              <span className="blueDot"></span>
            </NavLink>
          </ul>
        </div>
        <div className="sidebarMenu">
          <h2 className="sidebarTitle">External</h2>
          <ul className="sidebarList">
            <NavLink className="sidebarListItem link" to="/messages">
              <li className="listItemSidebar">Messages</li>
              <span className="redDot"></span>
            </NavLink>
            <NavLink className="sidebarListItem link" to="/newslettersignups">
              <li className="listItemSidebar">Newsletter Signups</li>
              <span className="redDot"></span>
            </NavLink>
             <NavLink className="sidebarListItem link" to="/emaillogs">
              <li className="listItemSidebar">Email Logs</li>
              <span className="yellowDot"></span>
            </NavLink>
          </ul>
        </div>
      </div>
      
    </div>
  );
};

export default Sidebar;
