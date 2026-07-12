import Event from "../models/Event.js";
import EventRegistration from "../models/EventRegistration.js";

const withCounts = async (events) => {
  const registrations = await EventRegistration.find({
    eventId: { $in: events.map((event) => event._id) }
  });

  return events.map((event) => {
    const registrationsCount = registrations.filter(
      (registration) => registration.eventId.toString() === event._id.toString()
    ).length;

    return {
      ...event.toObject(),
      registrationsCount
    };
  });
};

export const createEvent = async (req, res) => {
  const event = await Event.create({
    ...req.body,
    createdBy: req.user.id
  });

  res.json(event);
};

export const updateEvent = async (req, res) => {
  const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
    new: true
  });

  if (!event) {
    return res.status(404).json({ msg: "Event not found" });
  }

  res.json(event);
};

export const deleteEvent = async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({ msg: "Event not found" });
  }

  await Promise.all([
    Event.findByIdAndDelete(req.params.id),
    EventRegistration.deleteMany({ eventId: req.params.id })
  ]);

  res.json({ message: "Event deleted successfully" });
};

export const getEvents = async (req, res) => {
  const audienceFilter = req.user.role === "admin"
    ? {}
    : { audience: { $in: ["all", req.user.role] } };
  const events = await Event.find(audienceFilter).sort({ date: 1 });
  const items = await withCounts(events);
  res.json(items);
};

export const getEventById = async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({ msg: "Event not found" });
  }

  const [item] = await withCounts([event]);
  res.json(item);
};

export const registerEvent = async (req, res) => {
  const { eventId } = req.body;
  const event = await Event.findById(eventId);

  if (!event) {
    return res.status(404).json({ msg: "Event not found" });
  }

  if (event.audience !== "all" && event.audience !== req.user.role) {
    return res.status(403).json({ msg: "This event is not available for your role" });
  }

  const already = await EventRegistration.findOne({
    userId: req.user.id,
    eventId
  });

  if (already) {
    return res.status(400).json({ msg: "Already registered" });
  }

  const count = await EventRegistration.countDocuments({ eventId });

  if (event.capacity && count >= event.capacity) {
    return res.status(400).json({ msg: "Event is full" });
  }

  const reg = await EventRegistration.create({
    userId: req.user.id,
    eventId
  });

  res.json({ message: "Registered for event", reg });
};

export const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await EventRegistration.find({ userId: req.user.id })
      .populate("eventId")
      .sort({ createdAt: -1 });

    const events = registrations
      .filter((registration) => registration.eventId)
      .map((registration) => ({
        registrationId: registration._id,
        registeredAt: registration.createdAt,
        ...registration.eventId.toObject()
      }));

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
