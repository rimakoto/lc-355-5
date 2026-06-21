import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from '@/pages/Home';
import Favorites from '@/pages/Favorites';
import Calendar from '@/pages/Calendar';
import Review from '@/pages/Review';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/review" element={<Review />} />
      </Routes>
    </Router>
  );
}
