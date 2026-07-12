import EventRegistration from "../models/EventRegistration.js";
import User from "../models/User.js";
import Event from "../models/Event.js";
import Connection from "../models/Connection.js";
import Story from "../models/Story.js";
import AlumniProfile from "../models/AlumniProfile.js";

export const eventReport = async (req, res) => {
  const totalRegistrations = await EventRegistration.countDocuments();
  const totalEvents = await Event.countDocuments();

  res.json({
    totalRegistrations,
    averagePerEvent: totalEvents ? Number((totalRegistrations / totalEvents).toFixed(2)) : 0
  });
};

export const dashboardReport = async (req, res) => {
  try {
    const [
      totalUsers,
      totalAlumni,
      totalStudents,
      pendingApprovals,
      totalEvents,
      totalRegistrations,
      totalConnections,
      totalStories,
      departmentStats,
      yearStats
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "alumni", isApproved: true }),
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "alumni", isApproved: false }),
      Event.countDocuments(),
      EventRegistration.countDocuments(),
      Connection.countDocuments({ status: "accepted" }),
      Story.countDocuments(),
      AlumniProfile.aggregate([
        { $match: { department: { $exists: true, $ne: "" } } },
        { $group: { _id: "$department", count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } }
      ]),
      AlumniProfile.aggregate([
        { $match: { graduationYear: { $exists: true, $ne: null } } },
        { $group: { _id: "$graduationYear", count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    res.json({
      totalUsers, 
      totalAlumni,
      totalStudents,
      pendingApprovals,
      totalEvents,
      totalRegistrations,
      totalConnections,
      totalStories,
      alumniByDepartment: departmentStats,
      alumniByGraduationYear: yearStats
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
