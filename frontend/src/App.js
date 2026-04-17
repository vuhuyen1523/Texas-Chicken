import React, { useEffect } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

import Login from "./pages/Login";
import ForgotPass from "./pages/ForgotPass";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import News from "./pages/News";
import Map from "./pages/Map";
import Intro from "./pages/Intro";
import Cart from "./pages/Cart";
import Contact from "./pages/Contact";
import Profile from "./pages/Profile";
import Detail from "./pages/Detail";
import DetailNews from "./pages/DetailNews";
import Payment from "./pages/Payment";
import PaymentResult from './pages/PaymentResult';

import AdminLogin from "./admin/Login";
import AdminHome from "./admin/Home";
import Category from "./admin/Category";
import Product from "./admin/Product";
import AdminOffer from "./admin/Offer";
import AdminNews from "./admin/News";
import Customer from "./admin/Customer";
import Staff from "./admin/Staff";
import OrderList from "./admin/OrderList";
import StaffCreate from "./admin/StaffCreate";
import AdminProfile from "./admin/Profile";

const ProtectedLoginRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem("loggedIn");
  return isLoggedIn ? <Navigate to="/" /> : children;
};

const ProtectedUserRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem("loggedIn");
  return isLoggedIn ? children : <Navigate to="/dangnhap" replace />;
};

const PrivateRoute = ({ element, ...rest }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" />;
  }

  return element;
};

function App() {
  const navigate = useNavigate();

  useEffect(() => {
    if (
      localStorage.getItem("token") &&
      window.location.pathname === "/login"
    ) {
      navigate("/home");
    }
  }, [navigate]);

  return (
    
    <Routes>
      {/* Login */}
      <Route
        path="/dangnhap"
        element={
          <ProtectedLoginRoute>
            <Login />
          </ProtectedLoginRoute>
        }
      />
      <Route path="/login" element={<AdminLogin />} />

      {/* User Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/quenmatkhau" element={<ForgotPass />} />
      <Route path="/thucdon" element={<Menu />} />
      <Route path="/tintuc" element={<News />} />
      <Route path="/tintuc/:id" element={<DetailNews />} />
      <Route path="/nhahang" element={<Map />} />
      <Route path="/gioithieu" element={<Intro />} />
      <Route path="/lienhe" element={<Contact />} />
      <Route path="/thucdon/:id" element={<Detail />} />
      <Route
        path="/giohang"
        element={
          <ProtectedUserRoute>
            <Cart />
          </ProtectedUserRoute>
        }
      />
      <Route
        path="/trangcanhan"
        element={
          <ProtectedUserRoute>
            <Profile />
          </ProtectedUserRoute>
        }
      />
      <Route
        path="/thanhtoan"
        element={
          <ProtectedUserRoute>
            <Payment />
          </ProtectedUserRoute>
        }
      />
      <Route
        path="/payment-result"
        element={
          <ProtectedUserRoute>
            <PaymentResult />
          </ProtectedUserRoute>
        }
      />
      {/* <Route path="/payment-result" element={<PaymentResult />} /> */}

      {/* Admin Routes */}
      <Route path="/home" element={<PrivateRoute element={<AdminHome />} />} />
      <Route
        path="/category"
        element={<PrivateRoute element={<Category />} />}
      />
      <Route path="/product" element={<PrivateRoute element={<Product />} />} />
      <Route
        path="/offer"
        element={<PrivateRoute element={<AdminOffer />} />}
      />
      <Route path="/news" element={<PrivateRoute element={<AdminNews />} />} />
      <Route
        path="/orderlist"
        element={<PrivateRoute element={<OrderList />} />}
      />
      <Route
        path="/customer"
        element={<PrivateRoute element={<Customer />} />}
      />
      <Route path="/staff" element={<PrivateRoute element={<Staff />} />} />
      <Route
        path="/create-staff"
        element={<PrivateRoute element={<StaffCreate />} />}
      />
      <Route
        path="/profile"
        element={<PrivateRoute element={<AdminProfile />} />}
      />
    </Routes>
  );
}

export default App;