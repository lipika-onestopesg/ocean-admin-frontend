import TotalUsersCard from './analytics/totalUserCard/TotalUsersCard';
import UserTrendChart from './analytics/userTrends/UserTrendChart';
import WeeklyGrowthCard from './analytics/weeklyGrowthCard/WeeklyGrowthCard';
import './home.css';

const Home = () => {
  return (
    <div className="analytics-page">
      <h1>User Analytics Dashboard</h1>
      <div className="card-grid">
        <TotalUsersCard />
        <WeeklyGrowthCard />
      </div>
      <UserTrendChart />
    </div>
  );
};

export default Home;
