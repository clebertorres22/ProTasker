const express = require('express');
const db = require('../database');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

// Apply middleware to all task routes
router.use(authenticateToken);

// -----------------------------------------------------
// DASHBOARD STATS
// -----------------------------------------------------
router.get('/dashboard', (req, res) => {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    // Total tasks
    db.get(`SELECT COUNT(*) as total FROM tasks WHERE user_id = ?`, [userId], (err, rowTotal) => {
        if (err) return res.status(500).json({ error: 'Database error' });

        // Tasks done today
        db.get(`SELECT COUNT(*) as doneToday FROM tasks WHERE user_id = ? AND status = 'completed' AND date(created_at) = ?`, 
        [userId, today], (err, rowDoneToday) => {
            if (err) return res.status(500).json({ error: 'Database error' });

            // Overdue tasks
            db.get(`SELECT COUNT(*) as overdue FROM tasks WHERE user_id = ? AND status = 'pending' AND due_date < ? AND due_date IS NOT NULL`, 
            [userId, today], (err, rowOverdue) => {
                if (err) return res.status(500).json({ error: 'Database error' });

                res.json({
                    totalTasks: rowTotal.total,
                    doneToday: rowDoneToday.doneToday,
                    overdue: rowOverdue.overdue
                });
            });
        });
    });
});

// -----------------------------------------------------
// TASKS CRUD
// -----------------------------------------------------
router.get('/', (req, res) => {
    const userId = req.user.id;
    db.all(`
        SELECT t.*, c.name as category_name 
        FROM tasks t 
        LEFT JOIN categories c ON t.category_id = c.id
        WHERE t.user_id = ? 
        ORDER BY t.created_at DESC
    `, [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json(rows);
    });
});

router.post('/', (req, res) => {
    const { title, description, status, priority, due_date, category_id } = req.body;
    const userId = req.user.id;

    if (!title) {
        return res.status(400).json({ error: 'Title is required' });
    }

    db.run(
        `INSERT INTO tasks (title, description, status, priority, due_date, user_id, category_id) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [title, description, status || 'pending', priority || 'medium', due_date, userId, category_id],
        function(err) {
            if (err) return res.status(500).json({ error: 'Database error', details: err.message });
            
            db.get(`SELECT * FROM tasks WHERE id = ?`, [this.lastID], (err, row) => {
                res.status(201).json(row);
            });
        }
    );
});

router.put('/:id', (req, res) => {
    const { title, description, status, priority, due_date, category_id } = req.body;
    const taskId = req.params.id;
    const userId = req.user.id;

    db.run(
        `UPDATE tasks 
         SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, category_id = ? 
         WHERE id = ? AND user_id = ?`,
        [title, description, status, priority, due_date, category_id, taskId, userId],
        function(err) {
            if (err) return res.status(500).json({ error: 'Database error' });
            if (this.changes === 0) return res.status(404).json({ error: 'Task not found or unauthorized' });
            
            db.get(`SELECT * FROM tasks WHERE id = ?`, [taskId], (err, row) => {
                res.json(row);
            });
        }
    );
});

router.delete('/:id', (req, res) => {
    const taskId = req.params.id;
    const userId = req.user.id;

    db.run(`DELETE FROM tasks WHERE id = ? AND user_id = ?`, [taskId, userId], function(err) {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (this.changes === 0) return res.status(404).json({ error: 'Task not found or unauthorized' });
        res.json({ message: 'Task deleted successfully' });
    });
});

// -----------------------------------------------------
// CATEGORIES & TAGS API (Minimal Implementation)
// -----------------------------------------------------
router.get('/categories/all', (req, res) => {
    db.all(`SELECT * FROM categories WHERE user_id = ?`, [req.user.id], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json(rows);
    });
});

router.post('/categories/new', (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Category name is required' });

    db.run(`INSERT INTO categories (name, user_id) VALUES (?, ?)`, [name, req.user.id], function(err) {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.status(201).json({ id: this.lastID, name, user_id: req.user.id });
    });
});

module.exports = router;
