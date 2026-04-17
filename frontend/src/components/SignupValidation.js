function validations(valid) {
    let error = {}
    
    if(!valid.name) {
        error.name = "Tên không được để trống"
    }

    if(!valid.email) {
        error.email = "Email không được để trống"
    }
    else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(valid.email)) {
        error.email = "Email không hợp lệ";
    }

    if(!valid.password) {
        error.password = "Mật khẩu không được để trống"
    }
    else if (valid.password.length < 6) {
        error.password = "Mật khẩu phải dài hơn 6 ký tự";
    }
    
    return error;
}

export default validations;