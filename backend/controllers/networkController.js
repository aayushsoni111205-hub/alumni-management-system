import Connection from "../models/Connection.js";

export const sendRequest = async (req, res) => {
  try {
    const { receiverId } = req.body;

    if (req.user.id === receiverId) {
      return res.status(400).json({ msg: "Cannot connect yourself" });
    }

    const existing = await Connection.findOne({
      $or: [
        { sender: req.user.id, receiver: receiverId },
        { sender: receiverId, receiver: req.user.id }
      ]
    });

    if (existing) {
      return res.status(400).json({ msg: "Connection already exists" });
    }

    const conn = await Connection.create({
      sender: req.user.id,
      receiver: receiverId
    });

    res.json(conn);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const loadConnection = async (id) => Connection.findById(id);

export const acceptRequest = async (req, res) => {
  try {
    const conn = await loadConnection(req.params.id);

    if (!conn) {
      return res.status(404).json({ msg: "Connection not found" });
    }

    if (conn.receiver.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Not authorized" });
    }

    conn.status = "accepted";
    await conn.save();

    res.json({ message: "Connection accepted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const rejectRequest = async (req, res) => {
  try {
    const conn = await loadConnection(req.params.id);

    if (!conn) {
      return res.status(404).json({ msg: "Connection not found" });
    }

    if (conn.receiver.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Not authorized" });
    }

    conn.status = "rejected";
    await conn.save();

    res.json({ message: "Connection rejected" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const cancelConnection = async (req, res) => {
  try {
    const conn = await loadConnection(req.params.id);

    if (!conn) {
      return res.status(404).json({ msg: "Connection not found" });
    }

    const allowed = [conn.sender.toString(), conn.receiver.toString()].includes(req.user.id);

    if (!allowed && req.user.role !== "admin") {
      return res.status(403).json({ msg: "Not authorized" });
    }

    await Connection.findByIdAndDelete(req.params.id);
    res.json({ message: "Connection removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getConnections = async (req, res) => {
  try {
    const query = req.user.role === "admin"
      ? {}
      : {
          $or: [
            { sender: req.user.id },
            { receiver: req.user.id }
          ]
        };

    const connections = await Connection.find(query)
      .populate("sender", "name email role")
      .populate("receiver", "name email role")
      .sort({ createdAt: -1 });

    res.json(connections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
