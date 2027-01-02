import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import express from 'express';
import { createLoginRateLimiters } from '../src/routes/auth.js';

async function withServer(options, fn) {
    const app = express();
    app.use(express.json());
    const { loginIpRateLimiter, loginAccountRateLimiter } = createLoginRateLimiters({
        windowMs: 60_000,
        ...options,
    });
    app.post('/login', loginIpRateLimiter, loginAccountRateLimiter, (req, res) => {
        if (req.body?.password === 'correct-password-123') {
            return res.status(200).json({ status: 'ok' });
        }
        return res.status(401).json({ status: 'error', message: 'Invalid email or password' });
    });

    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    try {
        await fn(`http://127.0.0.1:${port}/login`);
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
}

test('Login rate limiter skips successful requests (11 legitimate logins succeed)', async () => {
    await withServer({ ipLimit: 5, accountLimit: 3 }, async (url) => {
        for (let i = 0; i < 11; i++) {
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: 'staff@example.com',
                    password: 'correct-password-123',
                }),
            });
            assert.equal(res.status, 200);
        }
    });
});

test('Login rate limiter blocks repeated failed attempts per account (even with spoofed XFF)', async () => {
    await withServer({ ipLimit: 10, accountLimit: 3 }, async (url) => {
        for (let i = 0; i < 3; i++) {
            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Forwarded-For': `203.0.113.${i + 1}`,
                },
                body: JSON.stringify({ email: 'TARGET@Example.com', password: 'wrong' }),
            });
            assert.equal(res.status, 401);
        }

        const blocked = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Forwarded-For': '198.51.100.250',
            },
            body: JSON.stringify({
                email: 'target@example.com',
                password: 'correct-password-123',
            }),
        });
        const json = await blocked.json();
        assert.equal(blocked.status, 429);
        assert.match(json.message, /this account/i);
    });
});

test('Login rate limiter enforces IP limit and ignores spoofed X-Forwarded-For headers', async () => {
    await withServer({ ipLimit: 3, accountLimit: 10 }, async (url) => {
        for (let i = 0; i < 3; i++) {
            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Forwarded-For': `203.0.113.${i + 10}`,
                },
                body: JSON.stringify({ email: `user${i}@example.com`, password: 'wrong' }),
            });
            assert.equal(res.status, 401);
        }

        const blocked = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Forwarded-For': '203.0.113.200',
            },
            body: JSON.stringify({ email: 'another@example.com', password: 'wrong' }),
        });
        const json = await blocked.json();
        assert.equal(blocked.status, 429);
        assert.match(json.message, /this network/i);
    });
});
