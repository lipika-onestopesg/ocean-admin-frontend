/* eslint-disable react/prop-types */
//import { axiosToken } from "@/lib/utils"
import {Route} from 'react-router-dom/cjs/react-router-dom.min';
import Topbar from './Topbar';
import Sidebar from './sidebar/Sidebar';
import Home from './Home';
import './dashboard.css';
import Posts from './Posts';
import EditPost from './EditPost';
import Categorys from './categorys/Categorys';
import AppUser from './appUser/AppUser';
import EditCategory from './categorys/EditCategory';
import Users from './Users';
import EditUser from './EditUser';
import Events from './eventsPage/Events';
import EditEvent from './eventsPage/EditEvent';
import Contacts from './contacts/Contacts';
import NewsLetterSignups from './Newsletter/NewsletterSignups';
import EditContacts from './contacts/EditContacts';
import OnBoardings from './onBoarding/onBoardings';
import ViewOnBoarding from './onBoarding/ViewOnboarding';
import packageJson from '../../package.json';
import SubmittedPostsTable from './submittedPosts/submittedPostsTable';
import SubmittedPostView from './submittedPosts/SubmittedPostView';
import AnalyticsDashboard from './pageAnalytics/AnalyticsDashboard';
import AdsSummary from './ads/AdsSummary';
import AdEditor from './ads/AdEditor';
import AdAnalytics from './ads/AdAnalytics';
import EntityAnalytics from './entityAnylitics/EntityAnaylitics';
import EmailLogs from './emailLogs/EmailLogs'

// eslint-disable-next-line no-unused-vars
const Dashboard = ({setUser}) => {
  return (
    <>
      <Topbar setUser={setUser} />
      <div className="containerDashboard">
        <Sidebar />
        <div className='rightPanel'>
        <Route path="/" exact>
          <Home />
        </Route>
        <Route exact path="/posts">
          <Posts />
        </Route>
        <Route exact path="/posts/:id">
          <EditPost />
        </Route>
        <Route exact path="/createPost">
          <EditPost />
        </Route>
        <Route exact path="/categorys">
          <Categorys />
        </Route>
        <Route exact path="/categorys/:id">
          <EditCategory />
        </Route>
        <Route exact path="/createCategory">
          <EditCategory />
        </Route>
        <Route exact path="/users">
          <Users />
        </Route>
        <Route exact path="/users/:id">
          <EditUser />
        </Route>
        <Route exact path="/createuser">
          <EditUser />
        </Route>
        <Route exact path="/events">
          <Events />
        </Route>
        <Route exact path="/events/:id">
          <EditEvent />
        </Route>
        <Route exact path="/createEvent">
          <EditEvent />
        </Route>
        <Route exact path="/messages">
          <Contacts />
        </Route>
        <Route exact path="/messages/:id">
          <EditContacts />
        </Route>
        <Route exact path="/newslettersignups">
          <NewsLetterSignups />
        </Route>
        <Route exact path="/onboardings">
          <OnBoardings />
        </Route>
        <Route exact path="/onboardings/:id">
          <ViewOnBoarding />
        </Route>
        <Route exact path="/appusers">
          <AppUser />
        </Route>
        <Route exact path="/submittedposts">
          <SubmittedPostsTable/>
        </Route>
        <Route exact path="/submittedposts/:id">
          <SubmittedPostView />
        </Route>
        <Route exact path="/pageanalytics">
          <AnalyticsDashboard />
        </Route>
      <Route exact path="/ads" component={AdsSummary} />
      <Route exact path="/ads/new"  >
        <AdEditor/>
      </Route>
      <Route exact path="/ads/:id([a-f0-9]{24})" >
        <AdEditor/>
      </Route>
      <Route exact path="/ads/:id/analytics" component={AdAnalytics} />
      <Route exact path="/ads-analytics" component={AdAnalytics} />
      <Route exact path="/emaillogs" component={EmailLogs} />
      <Route exact path="/entityanalytics/:entityType/:entityId" component={EntityAnalytics} />
      </div>
        <span className="version-number">v{packageJson.version}</span>
      </div>
    </>
  );
};

export default Dashboard;
