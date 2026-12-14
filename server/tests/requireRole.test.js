import assert from 'node:assert/strict';
import test from 'node:test';
import { requireRole } from '../src/middleware/requireRole.js';

function createMockRes() {
    return {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        },
    };
}

test('requireRole throws when called without valid role slugs', () => {
    assert.throws(() => requireRole(), TypeError);
    assert.throws(() => requireRole(''), TypeError);
    assert.throws(() => requireRole('   '), TypeError);
});

test('requireRole returns 401 when req.user is missing', () => {
    const middleware = requireRole('platform-admin');
    const res = createMockRes();
    let nextCalled = false;

    middleware({}, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
});

test('requireRole returns 403 for inactive users or non-matching roles', () => {
    const middleware = requireRole('platform-admin');

    const inactiveRes = createMockRes();
    let next1 = false;
    middleware(
        {
            user: {
                id: '1',
                isActive: false,
                role: { slug: 'platform-admin' },
            },
        },
        inactiveRes,
        () => {
            next1 = true;
        }
    );
    assert.equal(next1, false);
    assert.equal(inactiveRes.statusCode, 403);

    const assocRes = createMockRes();
    let next2 = false;
    middleware(
        {
            user: {
                id: '2',
                isActive: true,
                role: { slug: 'association-admin' },
            },
        },
        assocRes,
        () => {
            next2 = true;
        }
    );
    assert.equal(next2, false);
    assert.equal(assocRes.statusCode, 403);
});

test('requireRole allows matching role and ignores client-supplied role fields', () => {
    const middleware = requireRole('platform-admin');
    const res = createMockRes();
    let nextCalled = false;

    middleware(
        {
            user: {
                id: '1',
                isActive: true,
                role: { slug: 'platform-admin' },
            },
            body: { role: 'association-admin' },
        },
        res,
        () => {
            nextCalled = true;
        }
    );

    assert.equal(nextCalled, true);
    assert.equal(res.body, null);
});
