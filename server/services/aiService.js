const axios = require('axios');

const convertDurationToDays = (durationStr) => {
  if (!durationStr) return 30; // Default
  
  const lower = durationStr.toLowerCase();
  
  // Custom "X dias"
  if (lower.includes('dia')) {
    const match = lower.match(/\d+/);
    return match ? parseInt(match[0]) : 30;
  }
  
  // Predefined options
  if (lower.includes('semana')) {
    if (lower.includes('1')) return 7;
    if (lower.includes('2')) return 14;
    return 7;
  }
  
  if (lower.includes('mês') || lower.includes('mes')) {
    if (lower.includes('1')) return 30;
    if (lower.includes('2')) return 60;
    if (lower.includes('3')) return 90;
    return 30;
  }
  
  return 30;
};

const aiService = {
  generatePlan: async (theme, time) => {
    const webhookUrl = process.env.N8N_WEBHOOK_URL;

    if (!webhookUrl) {
      throw new Error('N8N_WEBHOOK_URL not configured');
    }

    const durationInDays = convertDurationToDays(time);

    try {
      const response = await axios.post(webhookUrl, {
        subject: theme,
        time: durationInDays
      }, {
        timeout: 60000 // 60 seconds timeout
      });

      // The structured response is expected to be in response.data
      return JSON.stringify(response.data);
    } catch (err) {
      console.error('ERRO ao chamar webhook do n8n:', err.message);
      throw new Error('Não foi possível gerar o plano. Tente novamente mais tarde.');
    }
  }
};

module.exports = aiService;
