const Blog = require("../models/blogModel");
const fs = require("fs");
const path = require("path");

const deleteImageFile = (imagePath) => {
    if (!imagePath) return;

    const fileName = imagePath.replace("/uploads/", "").replace("/public/uploads/", "");
    const fullPath = path.join(__dirname, "..", "public", "uploads", fileName);

    if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
    }
};

const addBlogPage = (req, res) => {
    res.render("blogAddPage", { error: null });
};

const createBlog = async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.render("blogAddPage", { error: "Title and content are required" });
        }

        await Blog.create({
            title,
            content,
            image: req.file ? "/uploads/" + req.file.filename : ""
        });

        return res.redirect("/blogs");
    } catch (error) {
        return res.render("blogAddPage", { error: "Blog not added" });
    }
};

const viewBlogs = async (req, res) => {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.render("blogListPage", { blogs });
};

const editBlogPage = async (req, res) => {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.redirect("/blogs");
    res.render("blogEditPage", { blog, error: null });
};

const updateBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.redirect("/blogs");

        blog.title = req.body.title;
        blog.content = req.body.content;

        if (req.file) {
            deleteImageFile(blog.image);
            blog.image = "/uploads/" + req.file.filename;
        }

        await blog.save();
        return res.redirect("/blogs");
    } catch (error) {
        return res.redirect("/blogs");
    }
};

const deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (blog) {
            deleteImageFile(blog.image);
            await Blog.findByIdAndDelete(req.params.id);
        }

        return res.redirect("/blogs");
    } catch (error) {
        return res.redirect("/blogs");
    }
};

module.exports = {
    addBlogPage,
    createBlog,
    viewBlogs,
    editBlogPage,
    updateBlog,
    deleteBlog
};
