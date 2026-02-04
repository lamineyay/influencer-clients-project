const nodemailer = require('nodemailer');
require('dotenv').config();

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Verify transporter connection
const verifyConnection = async () => {
  try {
    await transporter.verify();
    console.log('✅ Email service connected');
    return true;
  } catch (error) {
    console.error('❌ Email service error:', error.message);
    return false;
  }
};

// Send email
const sendEmail = async (to, subject, html, text = null) => {
  try {
    const mailOptions = {
      from: process.env.SMTP_FROM || `InfluMarket <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, '')
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('📧 Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    return { success: false, error: error.message };
  }
};

// Email templates
const templates = {
  // Welcome email after registration
  welcome: (name, role) => ({
    subject: 'Bienvenue sur InfluMarket! 🎉',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Bienvenue sur InfluMarket!</h1>
          </div>
          <div class="content">
            <h2>Bonjour ${name},</h2>
            <p>Nous sommes ravis de vous accueillir sur InfluMarket, la plateforme qui connecte les marques et les influenceurs!</p>
            <p>Votre compte <strong>${role === 'client' ? 'Client' : 'Influenceur'}</strong> a été créé avec succès.</p>
            ${role === 'client' ? `
              <p>En tant que client, vous pouvez maintenant:</p>
              <ul>
                <li>Créer des campagnes marketing</li>
                <li>Découvrir des influenceurs talentueux</li>
                <li>Gérer vos collaborations</li>
              </ul>
            ` : `
              <p>En tant qu'influenceur, vous pouvez maintenant:</p>
              <ul>
                <li>Recevoir des propositions de collaboration</li>
                <li>Postuler aux campagnes qui vous intéressent</li>
                <li>Développer votre activité</li>
              </ul>
            `}
            <center>
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login" class="button">
                Accéder à mon compte
              </a>
            </center>
          </div>
          <div class="footer">
            <p>© 2024 InfluMarket - Tous droits réservés</p>
            <p>Cet email a été envoyé automatiquement, merci de ne pas y répondre.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // New offer notification for influencer
  newOffer: (influencerName, clientName, campaignTitle, proposedPrice) => ({
    subject: `Nouvelle offre de collaboration! 💼`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #8b5cf6, #ec4899); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .offer-box { background: white; border: 2px solid #8b5cf6; border-radius: 10px; padding: 20px; margin: 20px 0; }
          .price { font-size: 24px; color: #8b5cf6; font-weight: bold; }
          .button { display: inline-block; background: #8b5cf6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💼 Nouvelle Offre!</h1>
          </div>
          <div class="content">
            <h2>Bonjour ${influencerName},</h2>
            <p>Excellente nouvelle! Vous avez reçu une nouvelle proposition de collaboration.</p>
            <div class="offer-box">
              <h3>📋 ${campaignTitle}</h3>
              <p><strong>Client:</strong> ${clientName}</p>
              <p><strong>Budget proposé:</strong></p>
              <p class="price">${proposedPrice}€</p>
            </div>
            <p>Connectez-vous à votre compte pour voir les détails et répondre à cette offre.</p>
            <center>
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard/influencer" class="button">
                Voir l'offre
              </a>
            </center>
          </div>
          <div class="footer">
            <p>© 2024 InfluMarket - Tous droits réservés</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // Collaboration status update
  collaborationUpdate: (userName, campaignTitle, status, isInfluencer) => ({
    subject: `Mise à jour de collaboration - ${status === 'accepted' ? 'Acceptée ✅' : status === 'rejected' ? 'Refusée ❌' : 'Terminée 🎉'}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: ${status === 'accepted' ? '#10b981' : status === 'rejected' ? '#ef4444' : '#3b82f6'}; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .status-box { background: white; border-radius: 10px; padding: 20px; margin: 20px 0; text-align: center; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${status === 'accepted' ? '✅ Collaboration Acceptée!' : status === 'rejected' ? '❌ Collaboration Refusée' : '🎉 Collaboration Terminée!'}</h1>
          </div>
          <div class="content">
            <h2>Bonjour ${userName},</h2>
            <div class="status-box">
              <h3>📋 ${campaignTitle}</h3>
              <p>Statut: <strong>${status === 'accepted' ? 'Acceptée' : status === 'rejected' ? 'Refusée' : 'Terminée'}</strong></p>
            </div>
            ${status === 'accepted' ? `
              <p>${isInfluencer ? 'Félicitations! Votre candidature a été acceptée.' : 'Vous avez accepté cette collaboration.'} Vous pouvez maintenant commencer à travailler sur cette campagne.</p>
            ` : status === 'rejected' ? `
              <p>${isInfluencer ? 'Malheureusement, votre candidature n\'a pas été retenue pour cette campagne.' : 'Vous avez refusé cette collaboration.'}</p>
              <p>Ne vous découragez pas, d'autres opportunités vous attendent!</p>
            ` : `
              <p>La collaboration a été marquée comme terminée. N'oubliez pas de laisser un avis!</p>
            `}
            <center>
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard/${isInfluencer ? 'influencer' : 'client'}" class="button">
                Voir mon tableau de bord
              </a>
            </center>
          </div>
          <div class="footer">
            <p>© 2024 InfluMarket - Tous droits réservés</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // New application notification for client
  newApplication: (clientName, influencerName, campaignTitle, proposedPrice) => ({
    subject: `Nouvelle candidature pour votre campagne! 📩`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #3b82f6, #06b6d4); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .application-box { background: white; border: 2px solid #3b82f6; border-radius: 10px; padding: 20px; margin: 20px 0; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📩 Nouvelle Candidature!</h1>
          </div>
          <div class="content">
            <h2>Bonjour ${clientName},</h2>
            <p>Un influenceur a postulé à votre campagne!</p>
            <div class="application-box">
              <h3>📋 ${campaignTitle}</h3>
              <p><strong>Influenceur:</strong> ${influencerName}</p>
              <p><strong>Prix proposé:</strong> ${proposedPrice}€</p>
            </div>
            <p>Connectez-vous pour voir le profil de l'influenceur et répondre à sa candidature.</p>
            <center>
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard/client" class="button">
                Voir la candidature
              </a>
            </center>
          </div>
          <div class="footer">
            <p>© 2024 InfluMarket - Tous droits réservés</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // Password reset email
  passwordReset: (name, resetLink) => ({
    subject: 'Réinitialisation de votre mot de passe 🔐',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #ef4444; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #ef4444; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Réinitialisation du mot de passe</h1>
          </div>
          <div class="content">
            <h2>Bonjour ${name},</h2>
            <p>Vous avez demandé la réinitialisation de votre mot de passe.</p>
            <p>Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe:</p>
            <center>
              <a href="${resetLink}" class="button">
                Réinitialiser mon mot de passe
              </a>
            </center>
            <div class="warning">
              <strong>⚠️ Important:</strong> Ce lien expire dans 1 heure. Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
            </div>
          </div>
          <div class="footer">
            <p>© 2024 InfluMarket - Tous droits réservés</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // OTP verification email
  otpEmail: (name, otpCode) => ({
    subject: 'Votre code de vérification OTP 🔐',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .otp-box { background: white; border: 3px dashed #3b82f6; border-radius: 10px; padding: 30px; margin: 20px 0; text-align: center; }
          .otp-code { font-size: 42px; font-weight: bold; color: #3b82f6; letter-spacing: 8px; font-family: monospace; }
          .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Code de vérification</h1>
          </div>
          <div class="content">
            <h2>Bonjour ${name},</h2>
            <p>Merci de vous être inscrit sur InfluMarket! Pour finaliser la création de votre compte, veuillez entrer le code de vérification ci-dessous:</p>
            <div class="otp-box">
              <p style="margin: 0; font-size: 14px; color: #6b7280;">Votre code OTP</p>
              <p class="otp-code">${otpCode}</p>
            </div>
            <div class="warning">
              <strong>⚠️ Important:</strong> Ce code expire dans 10 minutes. Ne partagez jamais ce code avec qui que ce soit.
            </div>
            <p style="text-align: center; color: #6b7280; font-size: 14px;">Si vous n'avez pas créé de compte sur InfluMarket, ignorez cet email.</p>
          </div>
          <div class="footer">
            <p>© 2024 InfluMarket - Tous droits réservés</p>
            <p>Cet email a été envoyé automatiquement, merci de ne pas y répondre.</p>
          </div>
        </div>
      </body>
      </html>
    `
  })
};

// Send templated emails
const sendWelcomeEmail = async (email, name, role) => {
  const template = templates.welcome(name, role);
  return sendEmail(email, template.subject, template.html);
};

const sendNewOfferEmail = async (email, influencerName, clientName, campaignTitle, proposedPrice) => {
  const template = templates.newOffer(influencerName, clientName, campaignTitle, proposedPrice);
  return sendEmail(email, template.subject, template.html);
};

const sendCollaborationUpdateEmail = async (email, userName, campaignTitle, status, isInfluencer) => {
  const template = templates.collaborationUpdate(userName, campaignTitle, status, isInfluencer);
  return sendEmail(email, template.subject, template.html);
};

const sendNewApplicationEmail = async (email, clientName, influencerName, campaignTitle, proposedPrice) => {
  const template = templates.newApplication(clientName, influencerName, campaignTitle, proposedPrice);
  return sendEmail(email, template.subject, template.html);
};

const sendPasswordResetEmail = async (email, name, resetLink) => {
  const template = templates.passwordReset(name, resetLink);
  return sendEmail(email, template.subject, template.html);
};

const sendOTPEmail = async (email, name, otpCode) => {
  const template = templates.otpEmail(name, otpCode);
  return sendEmail(email, template.subject, template.html);
};

const sendWarningEmail = async (email, userName, title, message) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f59e0b, #ef4444); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #fff3cd; padding: 30px; border: 2px solid #f59e0b; border-radius: 0 0 10px 10px; }
        .warning-box { background: white; padding: 20px; border-left: 4px solid #ef4444; margin: 20px 0; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⚠️ ${title}</h1>
        </div>
        <div class="content">
          <h2>Bonjour ${userName},</h2>
          <p>Vous avez reçu un avertissement de la part de l'équipe InfluMarket.</p>
          <div class="warning-box">
            <p><strong>Message :</strong></p>
            <p>${message}</p>
          </div>
          <p>Veuillez prendre connaissance de cet avertissement et vous assurer de respecter les conditions d'utilisation de la plateforme.</p>
          <center>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/notifications" class="button">
              Voir mes notifications
            </a>
          </center>
        </div>
        <div class="footer">
          <p>© 2024 InfluMarket - Tous droits réservés</p>
          <p>Cet email a été envoyé automatiquement, merci de ne pas y répondre.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  return sendEmail(email, `⚠️ ${title}`, html);
};

module.exports = {
  verifyConnection,
  sendEmail,
  sendWelcomeEmail,
  sendNewOfferEmail,
  sendCollaborationUpdateEmail,
  sendNewApplicationEmail,
  sendPasswordResetEmail,
  sendOTPEmail,
  sendWarningEmail
};
