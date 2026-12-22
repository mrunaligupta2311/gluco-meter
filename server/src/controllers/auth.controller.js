import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/database.js';
import { env } from '../config/env.js';

function createToken(userId) {
  return jwt.sign({},env.JWT_SECRET,{subject:userId,expiresIn:env.JWT_EXPIRES_IN});
}
function publicUser(user) {
  return {id:user.id,name:user.name,email:user.email,createdAt:user.created_at};
}

export async function register(req,res,next) {
  try {
    const {name,email,password}=req.validatedBody;
    const passwordHash=await bcrypt.hash(password,env.BCRYPT_ROUNDS);
    const result=await pool.query(
      `INSERT INTO users (name,email,password_hash) VALUES ($1,$2,$3)
       RETURNING id,name,email,created_at`,
      [name,email.toLowerCase(),passwordHash]
    );
    const user=result.rows[0];
    res.status(201).json({success:true,message:'Registration successful.',token:createToken(user.id),user:publicUser(user)});
  } catch(error) {
    if(error.code==='23505') return res.status(409).json({success:false,message:'An account with this email already exists.'});
    next(error);
  }
}

export async function login(req,res,next) {
  try {
    const {email,password}=req.validatedBody;
    const result=await pool.query(
      'SELECT id,name,email,password_hash,created_at FROM users WHERE email=$1',
      [email.toLowerCase()]
    );
    const user=result.rows[0];
    if(!user || !(await bcrypt.compare(password,user.password_hash))) {
      return res.status(401).json({success:false,message:'Invalid email or password.'});
    }
    res.json({success:true,message:'Login successful.',token:createToken(user.id),user:publicUser(user)});
  } catch(error) { next(error); }
}

export async function getProfile(req,res,next) {
  try {
    const result=await pool.query('SELECT id,name,email,created_at FROM users WHERE id=$1',[req.user.id]);
    if(!result.rows[0]) return res.status(404).json({success:false,message:'User not found.'});
    res.json({success:true,user:publicUser(result.rows[0])});
  } catch(error) { next(error); }
}

export async function updateProfile(req,res,next) {
  try {
    const {name,email}=req.validatedBody;
    const result=await pool.query(
      `UPDATE users SET name=COALESCE($1,name),email=COALESCE($2,email),updated_at=NOW()
       WHERE id=$3 RETURNING id,name,email,created_at`,
      [name ?? null,email?.toLowerCase() ?? null,req.user.id]
    );
    if(!result.rows[0]) return res.status(404).json({success:false,message:'User not found.'});
    res.json({success:true,message:'Profile updated successfully.',user:publicUser(result.rows[0])});
  } catch(error) {
    if(error.code==='23505') return res.status(409).json({success:false,message:'This email is already registered.'});
    next(error);
  }
}

export async function changePassword(req,res,next) {
  try {
    const {currentPassword,newPassword}=req.validatedBody;
    const result=await pool.query('SELECT password_hash FROM users WHERE id=$1',[req.user.id]);
    if(!result.rows[0]) return res.status(404).json({success:false,message:'User not found.'});
    const valid=await bcrypt.compare(currentPassword,result.rows[0].password_hash);
    if(!valid) return res.status(400).json({success:false,message:'Current password is incorrect.'});
    const passwordHash=await bcrypt.hash(newPassword,env.BCRYPT_ROUNDS);
    await pool.query('UPDATE users SET password_hash=$1,updated_at=NOW() WHERE id=$2',[passwordHash,req.user.id]);
    res.json({success:true,message:'Password changed successfully.'});
  } catch(error) { next(error); }
}

export async function getPreferences(req,res,next) {
  try {
    const result=await pool.query(
      `INSERT INTO user_preferences(user_id) VALUES($1)
       ON CONFLICT(user_id) DO UPDATE SET user_id=EXCLUDED.user_id
       RETURNING reading_reminders,weekly_summary`,
      [req.user.id]
    );
    res.json({success:true,preferences:{reminders:result.rows[0].reading_reminders,weekly:result.rows[0].weekly_summary}});
  } catch(error) { next(error); }
}

export async function updatePreferences(req,res,next) {
  try {
    const {reminders,weekly}=req.validatedBody;
    const result=await pool.query(
      `INSERT INTO user_preferences(user_id,reading_reminders,weekly_summary)
       VALUES($1,$2,$3)
       ON CONFLICT(user_id) DO UPDATE SET
         reading_reminders=EXCLUDED.reading_reminders,
         weekly_summary=EXCLUDED.weekly_summary,
         updated_at=NOW()
       RETURNING reading_reminders,weekly_summary`,
      [req.user.id,reminders,weekly]
    );
    res.json({success:true,message:'Preferences saved.',preferences:{reminders:result.rows[0].reading_reminders,weekly:result.rows[0].weekly_summary}});
  } catch(error) { next(error); }
}
