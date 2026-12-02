import { MotionConfig } from "framer-motion";
import { BrowserRouter, Route, Routes } from "react-router";
import { Home } from "@/pages/Home";
import { NotFound } from "@/pages/NotFound";

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          {/* One element for both URLs: the project window opens above a page that stays mounted. */}
          <Route path="/" element={<Home />}>
            <Route path="work/:slug" element={null} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
