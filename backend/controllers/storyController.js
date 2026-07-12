import Story from "../models/Story.js";

export const getStories = async (req, res) => {
  try {
    const stories = await Story.find({})
      .populate("userId", "name email role")
      .sort({ createdAt: -1 });

    res.json(stories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStoryById = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id).populate("userId", "name email role");

    if (!story) {
      return res.status(404).json({ msg: "Story not found" });
    }

    res.json(story);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createStory = async (req, res) => {
  try {
    const story = await Story.create({
      userId: req.user.id,
      title: req.body.title,
      excerpt: req.body.excerpt,
      content: req.body.content
    });

    res.json(story);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({ msg: "Story not found" });
    }

    if (story.userId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ msg: "Not authorized" });
    }

    story.title = req.body.title;
    story.excerpt = req.body.excerpt;
    story.content = req.body.content;
    await story.save();

    res.json(story);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({ msg: "Story not found" });
    }

    if (story.userId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ msg: "Not authorized" });
    }

    await Story.findByIdAndDelete(req.params.id);
    res.json({ message: "Story deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
