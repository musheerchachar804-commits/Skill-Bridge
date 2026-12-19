const jwt = require('jsonwebtoken');

const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    if (isProduction) {
      throw new Error('JWT_SECRET environment variable is not configured.');
    }
    return 'skillbridge_local_dev_jwt_secret';
  }
  return process.env.JWT_SECRET;
};

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, getJwtSecret(), {
    expiresIn: JWT_EXPIRES_IN
  });
};

const getCookieOptions = (overrides = {}) => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  ...overrides
});

const sendTokenResponse = (user, statusCode, res, message = 'Success') => {
  const token = generateToken(user._id, user.role);

  const cookieOptions = getCookieOptions({
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
  });

  res.cookie('token', token, cookieOptions);

  res.status(statusCode).json({
    success: true,
    message,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      location: user.location,
      avatar: user.avatar,
      bio: user.bio,
      status: user.status,
      createdAt: user.createdAt
    }
  });
};

const paginate = async (model, query = {}, options = {}) => {
  const page = Math.max(1, parseInt(options.page, 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(options.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const sort = options.sort || { createdAt: -1 };
  const populate = options.populate || '';
  const select = options.select || '';

  const total = await model.countDocuments(query);
  const totalPages = Math.ceil(total / limit);

  let queryBuilder = model.find(query).sort(sort).skip(skip).limit(limit);
  if (populate) queryBuilder = queryBuilder.populate(populate);
  if (select) queryBuilder = queryBuilder.select(select);

  const data = await queryBuilder;

  return {
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  };
};

module.exports = {
  generateToken,
  sendTokenResponse,
  getCookieOptions,
  getJwtSecret,
  paginate
};
