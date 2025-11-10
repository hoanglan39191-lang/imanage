const {
  BedrockRuntimeClient,
  InvokeModelCommand,
  InvokeModelWithResponseStreamCommand,
} = require('@aws-sdk/client-bedrock-runtime');

/**
 * AWS Bedrock 客户端
 * 
 * 直接调用 AWS Bedrock AI 模型
 * 支持 Claude、Nova 等模型
 */
class BedrockClient {
  constructor(config) {
    this.client = new BedrockRuntimeClient({
      region: config.region || 'us-east-1',
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });

    // 可用模型配置
    this.models = {
      'claude-sonnet-4': {
        id: 'anthropic.claude-3-5-sonnet-20241022-v2:0',
        name: 'Claude Sonnet 4',
        provider: 'Anthropic',
      },
      'claude-3.5-sonnet': {
        id: 'anthropic.claude-3-5-sonnet-20240620-v1:0',
        name: 'Claude 3.5 Sonnet',
        provider: 'Anthropic',
      },
      'nova-pro': {
        id: 'us.amazon.nova-pro-v1:0',
        name: 'Amazon Nova Pro',
        provider: 'Amazon',
      },
      'nova-lite': {
        id: 'us.amazon.nova-lite-v1:0',
        name: 'Amazon Nova Lite',
        provider: 'Amazon',
      },
      'nova-micro': {
        id: 'us.amazon.nova-micro-v1:0',
        name: 'Amazon Nova Micro',
        provider: 'Amazon',
      },
    };
  }

  /**
   * 发送消息（非流式）
   */
  async sendMessage(content, modelKey = 'claude-sonnet-4') {
    const modelConfig = this.models[modelKey];
    if (!modelConfig) {
      throw new Error(`Model not found: ${modelKey}`);
    }

    try {
      // 构建请求体
      const body = this.buildRequestBody(modelConfig.id, content);

      const command = new InvokeModelCommand({
        modelId: modelConfig.id,
        contentType: 'application/json',
        accept: 'application/json',
        body: JSON.stringify(body),
      });

      const response = await this.client.send(command);
      const responseBody = JSON.parse(new TextDecoder().decode(response.body));

      return this.parseResponse(responseBody, modelConfig.provider);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * 发送流式消息
   */
  async sendStreamMessage(content, modelKey = 'claude-sonnet-4', onChunk) {
    const modelConfig = this.models[modelKey];
    if (!modelConfig) {
      throw new Error(`Model not found: ${modelKey}`);
    }

    try {
      const body = this.buildRequestBody(modelConfig.id, content);

      const command = new InvokeModelWithResponseStreamCommand({
        modelId: modelConfig.id,
        contentType: 'application/json',
        accept: 'application/json',
        body: JSON.stringify(body),
      });

      const response = await this.client.send(command);
      let fullText = '';

      // 处理流式响应
      for await (const event of response.body) {
        if (event.chunk) {
          const chunk = JSON.parse(new TextDecoder().decode(event.chunk.bytes));
          
          // 解析不同模型的响应格式
          let text = '';
          if (modelConfig.provider === 'Anthropic') {
            // Claude 模型
            if (chunk.type === 'content_block_delta') {
              text = chunk.delta?.text || '';
            }
          } else if (modelConfig.provider === 'Amazon') {
            // Nova 模型
            text = chunk.outputText || '';
          }

          if (text) {
            fullText += text;
            if (onChunk) {
              onChunk({ content: text, fullContent: fullText });
            }
          }
        }
      }

      return {
        content: fullText,
        model: modelConfig.name,
        provider: modelConfig.provider,
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * 构建请求体
   */
  buildRequestBody(modelId, content) {
    // Claude 模型
    if (modelId.includes('anthropic')) {
      return {
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 4096,
        messages: [
          {
            role: 'user',
            content: content,
          },
        ],
      };
    }
    
    // Nova 模型
    if (modelId.includes('amazon.nova')) {
      return {
        messages: [
          {
            role: 'user',
            content: [
              {
                text: content,
              },
            ],
          },
        ],
        inferenceConfig: {
          max_new_tokens: 4096,
          temperature: 0.7,
        },
      };
    }

    throw new Error(`Unsupported model: ${modelId}`);
  }

  /**
   * 解析响应
   */
  parseResponse(responseBody, provider) {
    if (provider === 'Anthropic') {
      // Claude 响应格式
      const content = responseBody.content?.[0]?.text || '';
      return {
        content,
        model: responseBody.model,
        provider: 'Anthropic',
      };
    }
    
    if (provider === 'Amazon') {
      // Nova 响应格式
      const content = responseBody.output?.message?.content?.[0]?.text || '';
      return {
        content,
        model: responseBody.modelId,
        provider: 'Amazon',
      };
    }

    throw new Error(`Unknown provider: ${provider}`);
  }

  /**
   * 获取可用模型列表
   */
  getAvailableModels() {
    return Object.entries(this.models).map(([key, model]) => ({
      id: `bedrock:${key}`,
      name: model.name,
      provider: model.provider,
      description: `AWS Bedrock - ${model.name}`,
    }));
  }

  /**
   * 错误处理
   */
  handleError(error) {
    if (error.name === 'ValidationException') {
      return new Error('Invalid request parameters');
    }
    if (error.name === 'ResourceNotFoundException') {
      return new Error('Model not found or not accessible');
    }
    if (error.name === 'ThrottlingException') {
      return new Error('Too many requests, please try again later');
    }
    if (error.name === 'AccessDeniedException') {
      return new Error('AWS credentials are invalid or insufficient permissions');
    }
    return new Error(error.message || 'Bedrock API error');
  }
}

module.exports = BedrockClient;

