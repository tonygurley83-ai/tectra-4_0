const db = require('../server/egg/postgres');

class UserRepository {

  async findById(userId) {
    try {
      const result = await db.query(
        'SELECT * FROM users WHERE id = ? LIMIT 1',
        [userId]
      );
      return result.rows[0];
    } catch (error) {
      console.error('[UserRepository.findById ERROR]', error);
      throw error;
    }
  }

  async findByEmail(email) {
    try {
      const result = await db.query(
        'SELECT * FROM users WHERE email = ? LIMIT 1',
        [email]
      );
      return result.rows[0];
    } catch (error) {
      console.error('[UserRepository.findByEmail ERROR]', error);
      throw error;
    }
  }

  async findByIdentityHash(identityHash) {
    try {
      const result = await db.query(
        'SELECT * FROM users WHERE identity_hash = ? LIMIT 1',
        [identityHash]
      );
      return result.rows[0];
    } catch (error) {
      console.error('[UserRepository.findByIdentityHash ERROR]', error);
      throw error;
    }
  }

  async findIdentity(provider, providerUserId) {
    try {
      const result = await db.query(
        'SELECT * FROM user_identities WHERE provider = ? AND provider_user_id = ? LIMIT 1',
        [provider, providerUserId]
      );
      return result.rows[0];
    } catch (error) {
      console.error('[UserRepository.findIdentity ERROR]', error);
      throw error;
    }
  }

  async createUser(user) {
    try {
      await db.query(
        'INSERT INTO users (id, email, display_name, role, identity_hash) VALUES (?, ?, ?, ?, ?)',
        [user.id, user.email, user.displayName, user.role, user.identityHash]
      );
      return this.findById(user.id);
    } catch (error) {
      console.error('[UserRepository.createUser ERROR]', error);
      throw error;
    }
  }

  async createIdentity(identity) {
    try {
      await db.query(
        'INSERT INTO user_identities (id, user_id, provider, provider_user_id, provider_email) VALUES (?, ?, ?, ?, ?)',
        [identity.id, identity.userId, identity.provider, identity.providerUserId, identity.providerEmail]
      );
      const result = await db.query(
        'SELECT * FROM user_identities WHERE id = ? LIMIT 1',
        [identity.id]
      );
      return result.rows[0];
    } catch (error) {
      console.error('[UserRepository.createIdentity ERROR]', error);
      throw error;
    }
  }

  async updateLastLogin(userId) {
    try {
      await db.query(
        'UPDATE users SET last_login = NOW() WHERE id = ?',
        [userId]
      );
    } catch (error) {
      console.error('[UserRepository.updateLastLogin ERROR]', error);
      throw error;
    }
  }

}

module.exports = new UserRepository();
