// LOGIN
exports.login = (req, res) => {
    const { username, password } = req.body;

    if (username === "admin" && password === "123456") {
        req.session.user = { username };

        return res.status(200).json({
            message: "Login thành công",
            user: req.session.user
        });
    }

    return res.status(401).json({
        message: "Sai tài khoản hoặc mật khẩu"
    });
};

// LOGOUT
exports.logout = (req, res) => {
    if (!req.session.user) {
        return res.status(400).json({
            message: "Bạn chưa đăng nhập"
        });
    }

    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                message: "Lỗi khi logout"
            });
        }

        // xóa cookie session
        res.clearCookie("connect.sid");

        return res.status(200).json({
            message: "Logout thành công"
        });
    });
};