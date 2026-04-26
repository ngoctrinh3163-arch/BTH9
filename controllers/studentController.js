const students = require("../data/students");

// VALIDATE
function validate(data, currentId = null) {
    if (!data.name || data.name.length < 2)
        return "Tên ≥ 2 ký tự";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email))
        return "Email không hợp lệ";

    const exists = students.find(s =>
        s.email === data.email && s.id !== currentId
    );
    if (exists) return "Email đã tồn tại";

    if (data.age < 16 || data.age > 60)
        return "Tuổi 16-60";

    return null;
}

// GET ALL + FILTER + SORT + PAGINATION
exports.getAll = (req, res) => {
    let { name, class: cls, sort, page = 1, limit = 10 } = req.query;

    let result = students.filter(s => !s.isDeleted);

    if (name)
        result = result.filter(s => s.name.toLowerCase().includes(name.toLowerCase()));

    if (cls)
        result = result.filter(s => s.class === cls);

    if (sort === "age_desc")
        result.sort((a, b) => b.age - a.age);

    page = parseInt(page);
    limit = parseInt(limit);

    const start = (page - 1) * limit;
    const data = result.slice(start, start + limit);

    res.json({
        page,
        limit,
        total: result.length,
        data
    });
};

// GET BY ID
exports.getById = (req, res) => {
    const student = students.find(s => s.id == req.params.id && !s.isDeleted);

    if (!student)
        return res.status(404).json({ message: "Không tìm thấy" });

    res.json(student);
};

// CREATE
exports.create = (req, res) => {
    const error = validate(req.body);

    if (error)
        return res.status(400).json({ message: error });

    const newStudent = {
        id: Date.now(),
        ...req.body,
        isDeleted: false
    };

    students.push(newStudent);
    res.status(201).json(newStudent);
};

// UPDATE
exports.update = (req, res) => {
    const index = students.findIndex(s => s.id == req.params.id && !s.isDeleted);

    if (index === -1)
        return res.status(404).json({ message: "Không tìm thấy" });

    const error = validate(req.body, students[index].id);

    if (error)
        return res.status(400).json({ message: error });

    students[index] = { ...students[index], ...req.body };
    res.json(students[index]);
};

// SOFT DELETE
exports.remove = (req, res) => {
    const student = students.find(s => s.id == req.params.id);

    if (!student)
        return res.status(404).json({ message: "Không tìm thấy" });

    student.isDeleted = true;

    res.json({ message: "Đã xóa (soft delete)" });
};

// STATS
exports.stats = (req, res) => {
    const total = students.length;
    const active = students.filter(s => !s.isDeleted);
    const deleted = students.filter(s => s.isDeleted);

    const avg = active.reduce((sum, s) => sum + s.age, 0) / (active.length || 1);

    res.json({
        total,
        active: active.length,
        deleted: deleted.length,
        averageAge: avg
    });
};

// STATS BY CLASS
exports.statsByClass = (req, res) => {
    const map = {};

    students.filter(s => !s.isDeleted).forEach(s => {
        map[s.class] = (map[s.class] || 0) + 1;
    });

    const result = Object.keys(map).map(c => ({
        class: c,
        count: map[c]
    }));

    res.json(result);
};