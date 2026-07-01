const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const passport = require("../middleware/passport");

const loginPage = (req, res) => {
    if (req.isAuthenticated && req.isAuthenticated()) {
        return res.redirect("/dashboard");
    }

    res.render("adminSignin", { error: null });
};

const registerPage = (req, res) => {
    if (req.isAuthenticated && req.isAuthenticated()) {
        return res.redirect("/dashboard");
    }

    res.render("adminSignup", { error: null });
};

const signUp = async (req, res) => {
    try {
        let { name, email, password } = req.body;

        name = name ? name.trim() : "";
        email = email ? email.toLowerCase().trim() : "";
        password = password ? password.trim() : "";

        if (!name || !email || !password) {
            return res.render("adminSignup", { error: "All fields are required" });
        }

        const existUser = await User.findOne({ email });

        if (existUser) {
            return res.render("adminSignup", { error: "Email already registered" });
        }

        const hashPassword = await bcrypt.hash(password, 12);

        await User.create({ name, email, password: hashPassword });
        return res.redirect("/login");
    } catch (error) {
        console.error("DeskApp signup error", error);
        return res.render("adminSignup", { error: "Signup failed" });
    }
};

const signIn = (req, res, next) => {
    passport.authenticate("local", (err, user, info) => {
        if (err) {
            console.error("DeskApp signin error", err);
            return res.render("adminSignin", { error: "Login failed" });
        }

        if (!user) {
            return res.render("adminSignin", {
                error: info?.message || "Invalid email or password"
            });
        }

        req.logIn(user, (loginErr) => {
            if (loginErr) {
                console.error("DeskApp login session error", loginErr);
                return res.render("adminSignin", { error: "Login failed" });
            }

            return res.redirect("/dashboard");
        });
    })(req, res, next);
};

const logout = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }

        req.session.destroy((sessionErr) => {
            if (sessionErr) {
                return next(sessionErr);
            }

            res.clearCookie("connect.sid");
            return res.redirect("/login");
        });
    });
};

module.exports = {
    loginPage,
    registerPage,
    signUp,
    signIn,
    logout
};
