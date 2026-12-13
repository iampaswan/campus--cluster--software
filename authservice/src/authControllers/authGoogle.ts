import { Request, Response } from "express";

import { generateAccessToken, generateRefreshToken } from '../utilities/utils';

const FRONTEND_URL = process.env.FRONTEND_URL;

export const googleCallback = async (req: any, res: Response) => {


  const payload = {
    userId: req.user.id,
  };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  const frontendUrl =
    `${FRONTEND_URL}/oauth-success` +
    `#accessToken=${encodeURIComponent(accessToken)}` +
    `&refreshToken=${encodeURIComponent(refreshToken)}`;

  return res.redirect(frontendUrl);
};


