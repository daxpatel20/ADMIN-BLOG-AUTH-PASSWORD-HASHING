const express = require("express");
const router = express.Router();
const authController = require("../controllers/adminAuthController");
const blogController = require("../controllers/adminBlogController");
const isAuth = require("../middleware/adminSessionMiddleware");
const upload = require("../middleware/blogImageUploadMiddleware");

const redirectIfAuthenticated = (req, res, next) => {
    if (req.isAuthenticated && req.isAuthenticated()) {
        return res.redirect("/dashboard");
    }

    return next();
};

router.get("/", (req, res) => {
    if (req.isAuthenticated && req.isAuthenticated()) {
        return res.redirect("/dashboard");
    }

    return res.redirect("/login");
});

router.get("/login", redirectIfAuthenticated, authController.loginPage);
router.post("/login", authController.signIn);
router.get("/register", redirectIfAuthenticated, authController.registerPage);
router.post("/register", authController.signUp);
router.get("/logout", authController.logout);

router.get("/dashboard", isAuth, (req, res) => {
    res.render("adminDashboard");
});

router.get("/blog/add", isAuth, blogController.addBlogPage);
router.post("/blog/add", isAuth, upload.single("image"), blogController.createBlog);
router.get("/blogs", isAuth, blogController.viewBlogs);
router.get("/blog/edit/:id", isAuth, blogController.editBlogPage);
router.post("/blog/edit/:id", isAuth, upload.single("image"), blogController.updateBlog);
router.post("/blog/delete/:id", isAuth, blogController.deleteBlog);

module.exports = router;
