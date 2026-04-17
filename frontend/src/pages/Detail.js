import React, { useEffect, useState } from "react";
import "./Detail.css";
import { useParams } from "react-router-dom";
import Header from "../components/Header";
import Grab from "../images/grab.png";
import Shopee from "../images/shoppefood.png";
import Be from "../images/be.png";
import Footer from "../components/Footer";

function Detail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [optionGroups, setOptionGroups] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [selectedMultipleOptions, setSelectedMultipleOptions] = useState({});

  const increaseQuantity = () => {
    setQuantity((prevQuantity) => prevQuantity + 1);
  };

  const decreaseQuantity = () => {
    setQuantity((prevQuantity) => (prevQuantity > 1 ? prevQuantity - 1 : 1));
  };

  // Xử lý khi người dùng nhập trực tiếp vào ô input
  const handleQuantityChange = (e) => {
    const value = e.target.value;
    
    // Cho phép nhập rỗng khi đang xóa
    if (value === '') {
      setQuantity('');
      return;
    }
    
    // Chỉ cho phép nhập số
    const numValue = parseInt(value, 10);
    
    if (!isNaN(numValue) && numValue > 0) {
      setQuantity(numValue);
    }
  };

  // Xử lý khi blur (rời khỏi ô input)
  const handleQuantityBlur = () => {
    // Nếu để trống hoặc nhập số không hợp lệ, đặt lại về 1
    if (quantity === '' || quantity < 1) {
      setQuantity(1);
    }
  };

  const handleImageClick = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  // Fetch option groups cho sản phẩm
  useEffect(() => {
    fetch(`http://localhost:4000/api/product-options/${id}`)
      .then((res) => res.json())
      .then((data) => {
        console.log("Option groups data:", data); // Debug
        setOptionGroups(data);
        // Set default selected options (chọn option đầu tiên của mỗi group)
        const defaultSelections = {};
        const defaultMultipleSelections = {};
        data.forEach(group => {
          if (group.options && group.options.length > 0) {
            // Nếu là nhóm "Chọn tương" thì dùng checkbox (multiple selection)
            if (group.group_name === "Chọn tương") {
              defaultMultipleSelections[group.group_id] = [group.options[0].option_id];
            } else {
              // Các nhóm khác dùng radio (single selection)
              defaultSelections[group.group_id] = group.options[0].option_id;
            }
          }
        });
        setSelectedOptions(defaultSelections);
        setSelectedMultipleOptions(defaultMultipleSelections);
      })
      .catch((err) => console.error("Error fetching options:", err));
  }, [id]);

  useEffect(() => {
    fetch(`http://localhost:4000/api/related-products/${id}`)
      .then((res) => res.json())
      .then((data) => setRelatedProducts(data))
      .catch((err) => console.error("Error fetching related products:", err));
  }, [id]);

  useEffect(() => {
    fetch(`http://localhost:4000/api/thucdon/${id}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        return response.json();
      })
      .then((data) => {
        setProduct(data);
      })
      .catch((error) =>
        console.error("Error fetching product details:", error)
      );
  }, [id]);

  // Xử lý khi chọn option (radio - single selection)
  const handleOptionChange = (groupId, optionId) => {
    setSelectedOptions(prev => ({
      ...prev,
      [groupId]: optionId
    }));
  };

  // Xử lý khi chọn nhiều option (checkbox - multiple selection)
  const handleMultipleOptionChange = (groupId, optionId) => {
    setSelectedMultipleOptions(prev => {
      const currentSelections = prev[groupId] || [];
      const isSelected = currentSelections.includes(optionId);
      
      if (isSelected) {
        // Bỏ chọn
        return {
          ...prev,
          [groupId]: currentSelections.filter(id => id !== optionId)
        };
      } else {
        // Thêm chọn
        return {
          ...prev,
          [groupId]: [...currentSelections, optionId]
        };
      }
    });
  };

  // Tính tổng giá bao gồm options
  const calculateTotalPrice = () => {
    let total = parseFloat(product.product_price) || 0;
    
    optionGroups.forEach(group => {
      if (group.group_name === "Chọn tương") {
        // Tính giá cho multiple selection
        const selectedOptionIds = selectedMultipleOptions[group.group_id] || [];
        selectedOptionIds.forEach(optionId => {
          const selectedOption = group.options.find(opt => opt.option_id === optionId);
          if (selectedOption && selectedOption.option_price) {
            total += parseFloat(selectedOption.option_price) || 0;
          }
        });
      } else {
        // Tính giá cho single selection
        const selectedOptionId = selectedOptions[group.group_id];
        const selectedOption = group.options.find(opt => opt.option_id === selectedOptionId);
        if (selectedOption && selectedOption.option_price) {
          total += parseFloat(selectedOption.option_price) || 0;
        }
      }
    });

    const finalQuantity = quantity === '' || quantity < 1 ? 1 : quantity;
    return total * finalQuantity;
  };

  if (!product) {
    return <div>Loading...</div>;
  }

  const addToCart = async () => {
    const userId = localStorage.getItem("userID");
  
    if (!userId) {
      alert("Vui lòng đăng nhập để thêm vào giỏ hàng");
      return;
    }

    // Kiểm tra số lượng hợp lệ
    const finalQuantity = quantity === '' || quantity < 1 ? 1 : quantity;

    // Kiểm tra tổng giá không vượt quá 100 triệu
    const totalPrice = calculateTotalPrice();
    if (totalPrice >= 100000000) {
      alert("Tổng giá trị của giỏ hàng đã vượt giới hạn");
      return;
    }
  
    // Gom options đã chọn thành ARRAY
    const selectedOptionsData = [];
  
    optionGroups.forEach(group => {
      if (group.group_name === "Chọn tương") {
        const selectedIds = selectedMultipleOptions[group.group_id] || [];
        selectedIds.forEach(optionId => {
          const opt = group.options.find(o => o.option_id === optionId);
          if (opt) {
            selectedOptionsData.push({
              group_id: group.group_id,
              group_name: group.group_name,
              option_id: opt.option_id,
              option_name: opt.option_name,
              option_price: opt.option_price,
            });
          }
        });
      } else {
        const optionId = selectedOptions[group.group_id];
        const opt = group.options.find(o => o.option_id === optionId);
        if (opt) {
          selectedOptionsData.push({
            group_id: group.group_id,
            group_name: group.group_name,
            option_id: opt.option_id,
            option_name: opt.option_name,
            option_price: opt.option_price,
          });
        }
      }
    });
  
    try {
      const res = await fetch("http://localhost:4000/api/cart/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: Number(userId),
          product_id: product.product_id,
          // quantity: quantity,
          quantity: finalQuantity,
          selected_options: selectedOptionsData, // ⚠️ GỬI ARRAY
        }),
      });
  
      const data = await res.json();
  
      if (!res.ok) {
        throw new Error(data.message || "Thêm giỏ hàng thất bại");
      }
  
      alert("Đã thêm sản phẩm vào giỏ hàng");
    } catch (err) {
      console.error("Add to cart error:", err);
      alert("Không thể thêm vào giỏ hàng");
    }
  };  

  const formatDescription = (description) => {
    return description.split("\n").map((item, index) => (
      <span key={index}>
        {item}
        <br />
      </span>
    ));
  };

  return (
    <div>
      <Header />
      <div className="detail-combo">
        <div className="detail-img" onClick={handleImageClick}>
          <img
            src={`http://localhost:4000/uploads/product/${product.product_image}`}
            alt=""
          />
        </div>
        <div className="detail-txt">
          <h1>{product.product_name}</h1>
          <div className="detail-price">
            <div className="detail-price-txt">Giá bán:</div>
            <div className="detail-price-num">
              {new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(product.product_price)}
            </div>
          </div>
          <p className="detail-describe">
            {formatDescription(product.product_description)}
          </p>

          {/* Options Section */}
          {optionGroups.length > 0 && (
            <div className="product-options">
              {optionGroups.map(group => (
                <div key={group.group_id} className="option-group">
                  <h3>{group.group_name}</h3>
                  <div className="option-list">
                    {group.group_name === "Chọn tương" ? (
                      // Checkbox cho "Chọn tương" (multiple selection)
                      group.options.map(option => (
                        <label key={option.option_id} className="option-item">
                          <input
                            type="checkbox"
                            name={`group_${group.group_id}`}
                            value={option.option_id}
                            checked={(selectedMultipleOptions[group.group_id] || []).includes(option.option_id)}
                            onChange={() => handleMultipleOptionChange(group.group_id, option.option_id)}
                          />
                          <span className="option-label">
                            {option.option_name}
                            {parseFloat(option.option_price) > 0 && (
                              <span className="option-price">
                                {" "}+{new Intl.NumberFormat("vi-VN", {
                                  style: "currency",
                                  currency: "VND",
                                }).format(parseFloat(option.option_price))}
                              </span>
                            )}
                          </span>
                        </label>
                      ))
                    ) : (
                      // Radio cho các nhóm khác (single selection)
                      group.options.map(option => (
                        <label key={option.option_id} className="option-item">
                          <input
                            type="radio"
                            name={`group_${group.group_id}`}
                            value={option.option_id}
                            checked={selectedOptions[group.group_id] === option.option_id}
                            onChange={() => handleOptionChange(group.group_id, option.option_id)}
                          />
                          <span className="option-label">
                            {option.option_name}
                            {parseFloat(option.option_price) > 0 && (
                              <span className="option-price">
                                {" "}+{new Intl.NumberFormat("vi-VN", {
                                  style: "currency",
                                  currency: "VND",
                                }).format(parseFloat(option.option_price))}
                              </span>
                            )}
                          </span>
                        </label>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Hiển thị tổng giá */}
          {optionGroups.length > 0 && (
            <div className="total-price">
              <div className="total-price-txt">Tổng giá:</div>
              <div className="total-price-num">
                {new Intl.NumberFormat("vi-VN", {
                  style: "currency",
                  currency: "VND",
                }).format(calculateTotalPrice())}
              </div>
            </div>
          )}

          <div className="quantity-selector">
            <button onClick={decreaseQuantity} data-cy="decrease-detail-qty">-</button>
            <input 
              type="text" 
              value={quantity} 
              onChange={handleQuantityChange}
              onBlur={handleQuantityBlur}
              data-cy="item-detail-quantity"
            />
            <button onClick={increaseQuantity} data-cy="increase-detail-qty">+</button>
          </div>
          <div>
            {product.product_status === "Hết hàng" ? (
              <>
                <button className="buy-button-detail out-of-stock" disabled>
                  Hết hàng
                </button>
                <div className="out-of-stock-message">
                  Sản phẩm hiện đã hết hàng, vui lòng quay lại sau.
                </div>
              </>
            ) : (
              <button className="buy-button-detail" onClick={addToCart} data-cy="add-to-cart-btn">
                Thêm vào giỏ hàng
              </button>
            )}
          </div>
          <div className="detail-app">
            <h3>Quý khách có thể đặt ở</h3>
            <div>
              <a href="http://bit.ly/GrabxTexasChicken">
                <img src={Grab} alt="" />
              </a>
              <a href="https://shopeefood.vn/thuong-hieu/ga-ran-texas-chicken">
                <img src={Shopee} alt="" />
              </a>
              <a href="https://begroup.onelink.me/n83F/MC">
                <img src={Be} alt="" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="related-section">
        <h2 className="related-section-txt">SẢN PHẨM LIÊN QUAN</h2>

        <div className="related-list">
          {relatedProducts.map((item) => (
            <div className="related-item" key={item.product_id}>
              <a className='related-img' href={`/thucdon/${item.product_id}`}>
                <img
                  src={`http://localhost:4000/uploads/product/${item.product_image}`}
                  alt=""
                />
              </a>

              <a className="related-name" href={`/thucdon/${item.product_id}`}>{item.product_name}</a>

              <div className="related-price">
                <p>Giá bán:</p>
                <p>
                  {new Intl.NumberFormat("vi-VN", {
                    style: "currency",
                    currency: "VND",
                  }).format(item.product_price)}
                </p>
              </div>

              <a className='btn-related' href={`/thucdon/${item.product_id}`}>Xem chi tiết</a>
            </div>
          ))}
        </div>
      </div>

      <Footer />

      {isModalOpen && (
        <div className="modal-overlay-detail" onClick={handleCloseModal}>
          <div
            className="modal-content-detail"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="close-button" onClick={handleCloseModal}>
              &times;
            </span>
            <img
              src={`http://localhost:4000/uploads/product/${product.product_image}`}
              alt=""
              className="enlarged-image-detail"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default Detail;