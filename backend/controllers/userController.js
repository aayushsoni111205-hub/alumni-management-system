import User from "../models/User.js";
import AlumniProfile from "../models/AlumniProfile.js";
import StudentProfile from "../models/StudentProfile.js";
import Story from "../models/Story.js";
import EventRegistration from "../models/EventRegistration.js";
import Connection from "../models/Connection.js";
import Notification from "../models/Notification.js";

const parseList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean);

  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const getProfileModel = (role) => (role === "alumni" ? AlumniProfile : StudentProfile);

const serializeUser = (user, profile = null) => ({
  ...user.toObject(),
  profile
});

export const approveUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    user.isApproved = true;
    await user.save();

    res.json({ message: "User approved successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const setUserBlockStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    user.isBlocked = req.body.isBlocked;
    await user.save();

    res.json({
      message: user.isBlocked ? "User blocked successfully" : "User unblocked successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    await Promise.all([
      User.findByIdAndDelete(req.params.id),
      AlumniProfile.deleteOne({ userId: req.params.id }),
      StudentProfile.deleteOne({ userId: req.params.id }),
      Story.deleteMany({ userId: req.params.id }),
      EventRegistration.deleteMany({ userId: req.params.id }),
      Notification.deleteMany({ userId: req.params.id }),
      Connection.deleteMany({
        $or: [{ sender: req.params.id }, { receiver: req.params.id }]
      })
    ]);

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    const ProfileModel = getProfileModel(user.role);
    const profile = user.role === "admin" ? null : await ProfileModel.findOne({ userId: user._id });
    const stories = user.role === "alumni"
      ? await Story.find({ userId: user._id }).sort({ createdAt: -1 })
      : [];

    res.json({
      ...user.toObject(),
      profile,
      stories
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPendingAlumni = async (req, res) => {
try {
    const users = await User.find({
      role: "alumni",
      isApproved: false
    }).select("-password").sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    const ProfileModel = getProfileModel(user.role);
    const profile = user.role === "admin" ? null : await ProfileModel.findOne({ userId: user._id });

    res.json(serializeUser(user, profile));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAlumniProfileByUserId = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user || user.role !== "alumni") {
      return res.status(404).json({ msg: "Alumni not found" });
    }

    const profile = await AlumniProfile.findOne({ userId: user._id });
    res.json(serializeUser(user, profile));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStudentProfileByUserId = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user || user.role !== "student") {
      return res.status(404).json({ msg: "Student not found" });
    }

    const profile = await StudentProfile.findOne({ userId: user._id });
    res.json(serializeUser(user, profile));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    if (req.body.email && req.body.email !== user.email) {
      const duplicate = await User.findOne({ email: req.body.email, _id: { $ne: user._id } });
      if (duplicate) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }

    user.name = req.body.name ?? user.name;
    user.email = req.body.email ?? user.email;
    if (req.body.avatar !== undefined) user.avatar = req.body.avatar;
    await user.save();

    if (user.role === "admin") {
      return res.json({
        message: "Profile updated successfully",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isApproved: user.isApproved,
          isBlocked: user.isBlocked,
          avatar: user.avatar || null
        }
      });
    }

    const profilePayload = user.role === "alumni"
      ? {
          phone: req.body.phone,
          location: req.body.location,
          graduationYear: req.body.graduationYear,
          degree: req.body.degree,
          department: req.body.department,
          company: req.body.company,
          jobTitle: req.body.jobTitle,
          experience: req.body.experience,
          skills: parseList(req.body.skills),
          linkedin: req.body.linkedin,
          bio: req.body.bio,
          achievements: parseList(req.body.achievements)
        }
      : {
          studentId: req.body.studentId,
          phone: req.body.phone,
          location: req.body.location,
          department: req.body.department,
          course: req.body.course,
          graduationYear: req.body.graduationYear,
          skills: parseList(req.body.skills),
          interests: parseList(req.body.interests),
          bio: req.body.bio
        };

    const ProfileModel = getProfileModel(user.role);
    const profile = await ProfileModel.findOneAndUpdate(
      { userId: user._id },
      profilePayload,
      { new: true, upsert: true }
    );

    res.json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isApproved: user.isApproved,
        isBlocked: user.isBlocked,
        avatar: user.avatar || null
      },
      profile
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const uploadAvatar = async (req, res) => {
  try {
    const { avatar } = req.body; 
    const maxAvatarSize = 10 * 1024 * 1024;

    if (avatar !== null && avatar !== undefined) {
      if (!avatar.startsWith("data:image/")) {
        return res.status(400).json({ message: "Invalid image format" });
      }
      if (avatar.length > maxAvatarSize) {
        return res.status(400).json({ message: "Image too large. Max 10MB." });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: avatar || null },
      { new: true }
    ).select("-password");

    res.json({ message: avatar ? "Avatar updated successfully" : "Avatar removed", avatar: user.avatar });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUsers = async (req, res) => {
  try {
    const { role, search = "", approved } = req.query;
    const query = {};

    if (role) query.role = role;
    if (approved !== undefined) query.isApproved = approved === "true";
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    const users = await User.find(query).select("-password").sort({ createdAt: -1 });

    const enriched = await Promise.all(
      users.map(async (user) => {
        const ProfileModel = getProfileModel(user.role);
        const profile = user.role === "admin" ? null : await ProfileModel.findOne({ userId: user._id });
        return serializeUser(user, profile);
      })
    );

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
